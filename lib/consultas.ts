/**
 * As contas que mais de uma tela precisa fazer.
 *
 * Moram aqui para a resposta ser a mesma em todo lugar: se o Início diz
 * "3 atrasadas", o Financeiro tem de dizer 3 também. Quando o banco
 * entrar, boa parte vira view ou função SQL.
 */

import { competenciaDe, diferencaDias, hojeISO } from './formato'
import { contas } from './caixa'
import type {
  Comissao,
  Contrato,
  Dados,
  EtapaNegocio,
  Imovel,
  Negocio,
  Parcela,
  Pessoa,
  Visita,
} from './tipos'

/* ---------------- busca por id ---------------- */

export const imovelPorId = (d: Dados, id: string): Imovel | undefined =>
  d.imoveis.find((i) => i.id === id)

export const pessoaPorId = (d: Dados, id: string): Pessoa | undefined =>
  d.pessoas.find((p) => p.id === id)

export const contratoPorId = (d: Dados, id: string): Contrato | undefined =>
  d.contratos.find((c) => c.id === id)

/** O nome de um imóvel, sem quebrar quando ele não está visível. */
export const nomeImovel = (d: Dados, id: string): string =>
  imovelPorId(d, id)?.titulo ?? 'Imóvel fora da sua carteira'

export const nomePessoa = (d: Dados, id: string): string => pessoaPorId(d, id)?.nome ?? '—'

/* ---------------- imóveis ---------------- */

export const imoveisAtivos = (d: Dados): Imovel[] => d.imoveis.filter((i) => i.ativo)

/** O que o site mostra: ativo, disponível e com preço. */
export const imoveisNoAr = (d: Dados): Imovel[] =>
  d.imoveis.filter((i) => i.ativo && i.situacao === 'disponivel' && i.preco > 0)

/**
 * Imóvel parado: está no ar há mais de `dias` e ninguém visitou nesse
 * período. É o número que diz ao dono onde a carteira está travando.
 */
export function imoveisParados(d: Dados, dias = 60): Imovel[] {
  const hoje = hojeISO()
  return imoveisNoAr(d).filter((imovel) => {
    if (diferencaDias(imovel.criadoEm, hoje) < dias) return false
    const ultima = d.visitas
      .filter((v) => v.imovelId === imovel.id && v.status !== 'cancelada')
      .map((v) => v.data)
      .sort()
      .pop()
    return !ultima || diferencaDias(ultima, hoje) >= dias
  })
}

/** Há quantos dias este imóvel está no ar. */
export const diasNoAr = (imovel: Imovel): number => diferencaDias(imovel.criadoEm, hojeISO())

/* ---------------- visitas ---------------- */

export const visitasDoDia = (d: Dados, data: string): Visita[] =>
  d.visitas
    .filter((v) => v.data === data && v.status !== 'cancelada')
    .sort((a, b) => a.hora.localeCompare(b.hora))

/** Da data de hoje em diante, em ordem. */
export function visitasDaFrente(d: Dados, ateDias = 14): Visita[] {
  const hoje = hojeISO()
  return d.visitas
    .filter(
      (v) =>
        v.data >= hoje &&
        diferencaDias(hoje, v.data) <= ateDias &&
        v.status !== 'cancelada' &&
        v.status !== 'realizada',
    )
    .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`))
}

/** Marcadas e ainda não confirmadas: é a fila do atendimento. */
export const visitasAConfirmar = (d: Dados): Visita[] =>
  visitasDaFrente(d).filter((v) => v.status === 'marcada')

/* ---------------- pessoas ---------------- */

/** Interessado que entrou e ninguém assumiu. O pior tipo de perda. */
export const interessadosSemDono = (d: Dados): Pessoa[] =>
  d.pessoas.filter((p) => p.ativo && !p.corretorId && p.papeis.includes('interessado'))

/* ---------------- negócios ---------------- */

export const negociosAbertos = (d: Dados): Negocio[] =>
  d.negocios.filter((n) => n.ativo && n.etapa !== 'fechado' && n.etapa !== 'perdido')

export const negociosNaEtapa = (d: Dados, etapa: EtapaNegocio): Negocio[] =>
  d.negocios.filter((n) => n.ativo && n.etapa === etapa)

export const negociosFechadosEm = (d: Dados, competencia: string): Negocio[] =>
  d.negocios.filter((n) => n.etapa === 'fechado' && n.fechadoEm?.startsWith(competencia))

/** O valor que está na mesa: a soma das propostas em aberto. */
export const valorEmProposta = (d: Dados): number =>
  negociosNaEtapa(d, 'proposta')
    .concat(negociosNaEtapa(d, 'documentacao'))
    .reduce((soma, n) => soma + n.valorProposta, 0)

/* ---------------- locação ---------------- */

export const contratosAtivos = (d: Dados): Contrato[] =>
  d.contratos.filter((c) => c.ativo && c.status !== 'encerrado')

/** Contrato que termina em menos de `dias`: precisa de renovação ou aviso. */
export function contratosVencendo(d: Dados, dias = 90): Contrato[] {
  const hoje = hojeISO()
  return contratosAtivos(d).filter((c) => {
    const faltam = diferencaDias(hoje, c.fim)
    return faltam >= 0 && faltam <= dias
  })
}

/** Contrato cujo reajuste cai neste mês. */
export function contratosAReajustar(d: Dados, competencia = competenciaDe(hojeISO())): Contrato[] {
  const mes = Number(competencia.slice(5, 7))
  return contratosAtivos(d).filter((c) => c.mesReajuste === mes)
}

export const parcelasAtrasadas = (d: Dados): Parcela[] =>
  d.parcelas.filter((p) => p.status === 'atrasada').sort((a, b) => a.vencimento.localeCompare(b.vencimento))

export const parcelasDoMes = (d: Dados, competencia: string): Parcela[] =>
  d.parcelas.filter((p) => p.competencia === competencia)

/** Quanto do aluguel do mês ainda não entrou. */
export const aReceberDeAluguel = (d: Dados, competencia: string): number =>
  parcelasDoMes(d, competencia)
    .filter((p) => p.status !== 'paga')
    .reduce((soma, p) => soma + p.valor, 0)

/**
 * A taxa de administração que entrou no caixa num mês.
 *
 * Conta pelo dia em que o inquilino **pagou**, não pela competência: é
 * nesse dia que o dinheiro existe. `ateDia` serve para comparar mês
 * corrente com mês passado no mesmo ponto — comparar 16 dias contra 30
 * daria uma queda que não aconteceu.
 */
export function taxaRecebidaNoMes(d: Dados, competencia: string, ateDia?: number): number {
  return d.parcelas
    .filter(
      (p) =>
        p.status === 'paga' &&
        p.pagoEm &&
        competenciaDe(p.pagoEm) === competencia &&
        (ateDia === undefined || Number(p.pagoEm.slice(8, 10)) <= ateDia),
    )
    .reduce((soma, parcela) => {
      const contrato = d.contratos.find((c) => c.id === parcela.contratoId)
      if (!contrato) return soma
      return soma + Math.round((parcela.valor * contrato.taxaAdministracao) / 100)
    }, 0)
}

/** A taxa pela competência do aluguel, para a tela de locação. */
export const taxaDoMes = (d: Dados, competencia: string): number =>
  d.repasses.filter((r) => r.competencia === competencia).reduce((soma, r) => soma + r.valorTaxa, 0)

export const repassesPendentes = (d: Dados): number =>
  d.repasses.filter((r) => r.status === 'previsto').reduce((soma, r) => soma + r.valorRepassado, 0)

/**
 * Inadimplência do mês, em porcentagem do que era para entrar.
 * Zero quando não há nada a receber — não "nenhuma informação".
 */
export function inadimplencia(d: Dados, competencia: string): number {
  const doMes = parcelasDoMes(d, competencia)
  const total = doMes.reduce((soma, p) => soma + p.valor, 0)
  if (total === 0) return 0
  const atrasado = doMes.filter((p) => p.status === 'atrasada').reduce((s, p) => s + p.valor, 0)
  return (atrasado / total) * 100
}

/* ---------------- comissões ---------------- */

export const comissoesDoMes = (d: Dados, competencia: string): Comissao[] =>
  d.comissoes.filter((c) => c.competencia === competencia)

/** Pelo dia em que a comissão caiu. `ateDia` para comparar mês a mês no mesmo ponto. */
export const comissaoRecebidaNoMes = (d: Dados, competencia: string, ateDia?: number): number =>
  d.comissoes
    .filter(
      (c) =>
        c.status === 'recebida' &&
        c.recebidaEm &&
        competenciaDe(c.recebidaEm) === competencia &&
        (ateDia === undefined || Number(c.recebidaEm.slice(8, 10)) <= ateDia),
    )
    .reduce((soma, c) => soma + c.valorTotal, 0)

export const comissaoPrevistaNoMes = (d: Dados, competencia: string): number =>
  comissoesDoMes(d, competencia)
    .filter((c) => c.status === 'prevista')
    .reduce((soma, c) => soma + c.valorTotal, 0)

/**
 * Tudo que a corretora pôs no caixa num mês: comissão de venda + taxa de
 * administração. Com `ateDia`, só até aquele dia do mês.
 */
export const receitaDoMes = (d: Dados, competencia: string, ateDia?: number): number =>
  comissaoRecebidaNoMes(d, competencia, ateDia) + taxaRecebidaNoMes(d, competencia, ateDia)

/* ---------------- o que precisa de atenção ---------------- */

export type Pendencia = {
  id: string
  texto: string
  quantidade: number
  destino: string
  tom: 'erro' | 'alerta' | 'info'
}

/**
 * A lista do Início: o que pede ação hoje, na ordem em que dói.
 * Só entra o que a pessoa pode ver — os dados já chegam cortados.
 */
export function pendencias(d: Dados): Pendencia[] {
  const lista: Pendencia[] = []
  const hoje = hojeISO()

  const atrasadas = parcelasAtrasadas(d)
  if (atrasadas.length > 0) {
    lista.push({
      id: 'atrasadas',
      texto: atrasadas.length === 1 ? 'aluguel atrasado' : 'aluguéis atrasados',
      quantidade: atrasadas.length,
      destino: '/painel/financeiro',
      tom: 'erro',
    })
  }

  // Conta que venceu e ninguém pagou. Fica ao lado do aluguel atrasado
  // de propósito: são as duas pontas do mesmo problema de caixa.
  const vencidas = contas(d).filter((c) => c.tipo === 'saida' && c.vencimento < hoje)
  if (vencidas.length > 0) {
    lista.push({
      id: 'contas-vencidas',
      texto: vencidas.length === 1 ? 'conta vencida' : 'contas vencidas',
      quantidade: vencidas.length,
      destino: '/painel/financeiro',
      tom: 'erro',
    })
  }

  const semDono = interessadosSemDono(d)
  if (semDono.length > 0) {
    lista.push({
      id: 'sem-dono',
      texto: semDono.length === 1 ? 'interessado sem corretor' : 'interessados sem corretor',
      quantidade: semDono.length,
      destino: '/painel/pessoas',
      tom: 'erro',
    })
  }

  const aConfirmar = visitasAConfirmar(d)
  if (aConfirmar.length > 0) {
    lista.push({
      id: 'confirmar',
      texto: aConfirmar.length === 1 ? 'visita a confirmar' : 'visitas a confirmar',
      quantidade: aConfirmar.length,
      destino: '/painel/visitas',
      tom: 'alerta',
    })
  }

  const deHoje = visitasDoDia(d, hoje)
  if (deHoje.length > 0) {
    lista.push({
      id: 'hoje',
      texto: deHoje.length === 1 ? 'visita hoje' : 'visitas hoje',
      quantidade: deHoje.length,
      destino: '/painel/visitas',
      tom: 'info',
    })
  }

  const vencendo = contratosVencendo(d, 90)
  if (vencendo.length > 0) {
    lista.push({
      id: 'vencendo',
      texto:
        vencendo.length === 1
          ? 'contrato vence em 90 dias'
          : 'contratos vencem em 90 dias',
      quantidade: vencendo.length,
      destino: '/painel/locacao',
      tom: 'alerta',
    })
  }

  const parados = imoveisParados(d, 60)
  if (parados.length > 0) {
    lista.push({
      id: 'parados',
      texto: parados.length === 1 ? 'imóvel sem visita há 2 meses' : 'imóveis sem visita há 2 meses',
      quantidade: parados.length,
      destino: '/painel/imoveis',
      tom: 'alerta',
    })
  }

  const propostas = negociosNaEtapa(d, 'proposta')
  if (propostas.length > 0) {
    lista.push({
      id: 'propostas',
      texto: propostas.length === 1 ? 'proposta esperando resposta' : 'propostas esperando resposta',
      quantidade: propostas.length,
      destino: '/painel/negocios',
      tom: 'info',
    })
  }

  return lista
}
