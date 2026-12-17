/**
 * O caixa da corretora: o que a planilha guardava.
 *
 * Duas fontes entram na **mesma** lista:
 *
 *  - o que foi digitado à mão (`Lancamento`): aluguel da sala, energia,
 *    placa, taxa de cadastro;
 *  - o que o sistema já sabe, calculado das outras telas: comissão de
 *    venda recebida, taxa de administração, repasse pago, a parte do
 *    corretor na comissão.
 *
 * O segundo grupo nunca é digitado — é derivado aqui, toda vez. Assim não
 * existe o erro clássico da planilha: a venda lançada duas vezes, uma pelo
 * corretor e outra pelo dono.
 *
 * Nada neste arquivo sabe de tela.
 */

import {
  competenciaCurta,
  competenciaDe,
  diferencaDias,
  hojeISO,
  somarDias,
  somarMeses,
} from '@/lib/formato'
import type { Dados, Lancamento, TipoLancamento } from '@/lib/tipos'

/* ------------------------------------------------------------------ *
 *  Categorias
 * ------------------------------------------------------------------ */

export type Categoria = {
  id: string
  nome: string
  tipo: TipoLancamento
  /** Como a despesa é lida no fim do mês. */
  grupo: 'Operação' | 'Escritório' | 'Equipe' | 'Imóvel' | 'Serviço' | 'Dinheiro de terceiro'
  /** Nasce de outra tela: não aparece no formulário de lançamento. */
  doSistema?: boolean
}

export const CATEGORIAS: Categoria[] = [
  /* ---- entradas ---- */
  { id: 'comissao-venda', nome: 'Comissão de venda', tipo: 'entrada', grupo: 'Operação', doSistema: true },
  { id: 'taxa-administracao', nome: 'Taxa de administração', tipo: 'entrada', grupo: 'Operação', doSistema: true },
  // O aluguel inteiro cai na conta da corretora e quase todo ele sai de
  // novo no repasse. É dinheiro de terceiro passando: tem de entrar, ou a
  // saída do repasse ficaria sozinha e o mês fecharia no vermelho.
  { id: 'aluguel-inquilino', nome: 'Aluguel do inquilino', tipo: 'entrada', grupo: 'Dinheiro de terceiro', doSistema: true },
  { id: 'taxa-cadastro', nome: 'Taxa de cadastro e análise', tipo: 'entrada', grupo: 'Serviço' },
  { id: 'vistoria', nome: 'Vistoria e laudo', tipo: 'entrada', grupo: 'Serviço' },
  { id: 'assessoria', nome: 'Assessoria de documentação', tipo: 'entrada', grupo: 'Serviço' },
  { id: 'multa', nome: 'Multa de contrato', tipo: 'entrada', grupo: 'Operação' },
  { id: 'outra-entrada', nome: 'Outra entrada', tipo: 'entrada', grupo: 'Operação' },

  /* ---- saídas ---- */
  { id: 'comissao-corretor', nome: 'Comissão do corretor', tipo: 'saida', grupo: 'Equipe', doSistema: true },
  { id: 'repasse-proprietario', nome: 'Repasse ao proprietário', tipo: 'saida', grupo: 'Dinheiro de terceiro', doSistema: true },
  { id: 'aluguel-sala', nome: 'Aluguel da sala', tipo: 'saida', grupo: 'Escritório' },
  { id: 'energia', nome: 'Energia', tipo: 'saida', grupo: 'Escritório' },
  { id: 'agua', nome: 'Água', tipo: 'saida', grupo: 'Escritório' },
  { id: 'internet', nome: 'Internet e telefone', tipo: 'saida', grupo: 'Escritório' },
  { id: 'sistema', nome: 'Sistema e assinaturas', tipo: 'saida', grupo: 'Escritório' },
  { id: 'marketing', nome: 'Anúncio e portal', tipo: 'saida', grupo: 'Operação' },
  { id: 'placa', nome: 'Placa e material de rua', tipo: 'saida', grupo: 'Imóvel' },
  { id: 'fotos', nome: 'Foto, vídeo e drone', tipo: 'saida', grupo: 'Imóvel' },
  { id: 'manutencao', nome: 'Manutenção e limpeza', tipo: 'saida', grupo: 'Imóvel' },
  { id: 'cartorio', nome: 'Cartório e documentação', tipo: 'saida', grupo: 'Serviço' },
  { id: 'contador', nome: 'Contador', tipo: 'saida', grupo: 'Escritório' },
  { id: 'salario', nome: 'Salário e pró-labore', tipo: 'saida', grupo: 'Equipe' },
  { id: 'imposto', nome: 'Imposto e taxa', tipo: 'saida', grupo: 'Escritório' },
  { id: 'combustivel', nome: 'Combustível e deslocamento', tipo: 'saida', grupo: 'Operação' },
  { id: 'outra-saida', nome: 'Outra saída', tipo: 'saida', grupo: 'Operação' },
]

const PORID = new Map(CATEGORIAS.map((c) => [c.id, c]))

export const categoria = (id: string): Categoria | undefined => PORID.get(id)

export const nomeCategoria = (id: string): string => PORID.get(id)?.nome ?? 'Sem categoria'

/** As que o dono escolhe no formulário: as do sistema nascem sozinhas. */
export const categoriasDe = (tipo: TipoLancamento): Categoria[] =>
  CATEGORIAS.filter((c) => c.tipo === tipo && !c.doSistema)

/* ------------------------------------------------------------------ *
 *  O movimento: a linha que a tela desenha
 * ------------------------------------------------------------------ */

export type OrigemMovimento = 'manual' | 'comissao' | 'comissao-corretor' | 'taxa' | 'repasse'

export type Movimento = {
  id: string
  /** AAAA-MM-DD: o dia em que o dinheiro andou. */
  data: string
  tipo: TipoLancamento
  valor: number
  categoriaId: string
  descricao: string
  /** Nome de quem está do outro lado, quando há. Entra na busca. */
  quem: string
  origem: OrigemMovimento
  /** Só o manual se edita no caixa; o resto tem tela própria. */
  lancamento: Lancamento | null
  /** Para onde a linha leva quando ela nasceu em outra tela. */
  destino: string | null
}

/**
 * Tudo que entrou e saiu, do mais recente ao mais antigo.
 *
 * A comissão recebida entra pelo valor cheio e a parte do corretor sai no
 * mesmo dia: é assim que o dinheiro realmente anda na conta da corretora,
 * e é o que faz "sobrou" ser um número honesto. Quando o contrato fechar
 * e houver banco, a saída passa a ter data própria — a do pagamento.
 */
export function movimentos(d: Dados): Movimento[] {
  const lista: Movimento[] = []

  const tituloDoImovel = (id: string) => d.imoveis.find((i) => i.id === id)?.titulo ?? ''
  const nomeDaPessoa = (id: string) => d.pessoas.find((p) => p.id === id)?.nome ?? ''
  const nomeDoMembro = (id: string) => d.membros.find((m) => m.id === id)?.nome ?? ''

  /* ---- digitado à mão ---- */
  // `?? []` por causa de quem já usa a demonstração: o estado guardado no
  // navegador dele foi salvo antes de o caixa existir.
  ;(d.lancamentos ?? [])
    // Sem data, é conta a vencer: ainda não é dinheiro. Ela vive em
    // `contas()`, e só entra aqui no dia em que receber baixa.
    .filter((l) => l.ativo && l.data)
    .forEach((l) => {
      const quem =
        nomeDaPessoa(l.pessoaId) || nomeDoMembro(l.corretorId) || tituloDoImovel(l.imovelId)
      lista.push({
        id: l.id,
        data: l.data,
        tipo: l.tipo,
        valor: l.valor,
        categoriaId: l.categoria,
        descricao: l.descricao,
        quem,
        origem: 'manual',
        lancamento: l,
        destino: null,
      })
    })

  /* ---- comissão de venda ---- */
  d.comissoes
    .filter((c) => c.status === 'recebida' && c.recebidaEm)
    .forEach((c) => {
      const negocio = d.negocios.find((n) => n.id === c.negocioId)
      const imovel = negocio ? tituloDoImovel(negocio.imovelId) : ''
      lista.push({
        id: `mv-${c.id}`,
        data: c.recebidaEm!,
        tipo: 'entrada',
        valor: c.valorTotal,
        categoriaId: 'comissao-venda',
        descricao: imovel || 'Venda fechada',
        quem: nomeDoMembro(c.corretorId),
        origem: 'comissao',
        lancamento: null,
        destino: '/painel/negocios',
      })

      if (c.parteCorretor > 0) {
        lista.push({
          id: `mv-${c.id}-corretor`,
          data: c.recebidaEm!,
          tipo: 'saida',
          valor: c.parteCorretor,
          categoriaId: 'comissao-corretor',
          descricao: imovel || 'Venda fechada',
          quem: nomeDoMembro(c.corretorId),
          origem: 'comissao-corretor',
          lancamento: null,
          destino: '/painel/negocios',
        })
      }
    })

  /* ---- aluguel do inquilino: no dia em que ele pagou ---- */
  // Entra o aluguel inteiro, não só a taxa. O extrato do banco mostra os
  // R$ 2.200 chegando e os R$ 1.980 saindo no repasse; se o caixa
  // guardasse só os R$ 220 da casa, a saída do repasse ficaria sem par e
  // todo mês com contrato ativo fecharia negativo.
  d.parcelas
    .filter((p) => p.status === 'paga' && p.pagoEm)
    .forEach((p) => {
      const contrato = d.contratos.find((c) => c.id === p.contratoId)
      if (!contrato) return
      lista.push({
        id: `mv-${p.id}`,
        data: p.pagoEm!,
        tipo: 'entrada',
        valor: p.valor,
        categoriaId: 'aluguel-inquilino',
        descricao: `Aluguel de ${competenciaCurta(p.competencia)} · ${tituloDoImovel(contrato.imovelId) || 'imóvel'}`,
        quem: nomeDaPessoa(contrato.inquilinoId),
        origem: 'taxa',
        lancamento: null,
        destino: '/painel/locacao',
      })
    })

  /* ---- repasse pago ao proprietário ---- */
  d.repasses
    .filter((r) => r.status === 'pago' && r.pagoEm)
    .forEach((r) => {
      const contrato = d.contratos.find((c) => c.id === r.contratoId)
      lista.push({
        id: `mv-${r.id}`,
        data: r.pagoEm!,
        tipo: 'saida',
        valor: r.valorRepassado,
        categoriaId: 'repasse-proprietario',
        descricao: contrato ? tituloDoImovel(contrato.imovelId) : 'Aluguel',
        quem: contrato ? nomeDaPessoa(contrato.proprietarioId) : '',
        origem: 'repasse',
        lancamento: null,
        destino: '/painel/locacao',
      })
    })

  return lista.sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : a.id < b.id ? 1 : -1))
}

/* ------------------------------------------------------------------ *
 *  Contas a vencer
 * ------------------------------------------------------------------ */

/** Quando a corretora repassa, se o dono ainda não escolheu o dia. */
export const DIA_REPASSE_PADRAO = 20

export type Conta = {
  id: string
  tipo: TipoLancamento
  valor: number
  /** AAAA-MM-DD. */
  vencimento: string
  /**
   * A data é um palpite da casa, não um boleto. Comissão de venda cai na
   * escritura, e escritura não tem dia marcado — dizer "vence" ali seria
   * inventar prazo que ninguém combinou.
   */
  estimado: boolean
  descricao: string
  quem: string
  categoriaId: string
  origem: OrigemMovimento
  /** Só a conta digitada recebe baixa aqui; o resto tem tela própria. */
  lancamento: Lancamento | null
  destino: string | null
}

/** Último dia do mês de uma competência AAAA-MM. */
const fimDaCompetencia = (competencia: string) =>
  somarDias(somarMeses(`${competencia}-01`, 1), -1)

/**
 * O que ainda vai acontecer, dos dois lados.
 *
 * Digitado: a conta de luz que chegou e vence dia 20. Do sistema: o
 * aluguel que o inquilino ainda não pagou, o repasse que a casa ainda
 * não devolveu e a comissão de venda fechada que ainda não caiu.
 *
 * O repasse vence no dia que o dono escolhe em Aparência: toda corretora
 * tem um ("repassamos todo dia 10"), e segurar dinheiro de terceiro
 * depois disso é o atraso que estraga a relação com o proprietário.
 */
export function contas(d: Dados): Conta[] {
  const lista: Conta[] = []
  const diaRepasse = d.aparencia?.diaRepasse || DIA_REPASSE_PADRAO

  const tituloDoImovel = (id: string) => d.imoveis.find((i) => i.id === id)?.titulo ?? ''
  const nomeDaPessoa = (id: string) => d.pessoas.find((p) => p.id === id)?.nome ?? ''
  const nomeDoMembro = (id: string) => d.membros.find((m) => m.id === id)?.nome ?? ''

  ;(d.lancamentos ?? [])
    .filter((l) => l.ativo && !l.data && l.vencimento)
    .forEach((l) => {
      lista.push({
        id: l.id,
        tipo: l.tipo,
        valor: l.valor,
        vencimento: l.vencimento,
        estimado: false,
        descricao: l.descricao,
        quem: nomeDaPessoa(l.pessoaId) || nomeDoMembro(l.corretorId) || tituloDoImovel(l.imovelId),
        categoriaId: l.categoria,
        origem: 'manual',
        lancamento: l,
        destino: null,
      })
    })

  /* ---- aluguel que ainda não entrou ---- */
  d.parcelas
    .filter((p) => p.status !== 'paga')
    .forEach((p) => {
      const contrato = d.contratos.find((c) => c.id === p.contratoId)
      lista.push({
        id: `ct-${p.id}`,
        tipo: 'entrada',
        valor: p.valor,
        vencimento: p.vencimento,
        estimado: false,
        descricao: `Aluguel de ${competenciaCurta(p.competencia)} · ${
          contrato ? tituloDoImovel(contrato.imovelId) : 'imóvel'
        }`,
        quem: contrato ? nomeDaPessoa(contrato.inquilinoId) : '',
        categoriaId: 'aluguel-inquilino',
        origem: 'taxa',
        lancamento: null,
        destino: '/painel/locacao',
      })
    })

  /* ---- repasse que a casa ainda não devolveu ---- */
  d.repasses
    .filter((r) => r.status === 'previsto')
    .forEach((r) => {
      const contrato = d.contratos.find((c) => c.id === r.contratoId)
      // Vence no dia que o dono escolheu — ou dois dias depois de o
      // aluguel entrar, se ele entrou atrasado. Não existe repassar antes
      // de receber.
      const parcela = d.parcelas.find(
        (p) => p.contratoId === r.contratoId && p.competencia === r.competencia,
      )
      const doDia = `${r.competencia}-${String(diaRepasse).padStart(2, '0')}`
      const dePagamento = parcela?.pagoEm ? somarDias(parcela.pagoEm, 2) : doDia
      lista.push({
        id: `ct-${r.id}`,
        tipo: 'saida',
        valor: r.valorRepassado,
        vencimento: dePagamento > doDia ? dePagamento : doDia,
        estimado: false,
        descricao: contrato ? tituloDoImovel(contrato.imovelId) : 'Aluguel',
        quem: contrato ? nomeDaPessoa(contrato.proprietarioId) : '',
        categoriaId: 'repasse-proprietario',
        origem: 'repasse',
        lancamento: null,
        destino: '/painel/locacao',
      })
    })

  /* ---- comissão fechada que ainda não caiu ---- */
  d.comissoes
    .filter((c) => c.status === 'prevista')
    .forEach((c) => {
      const negocio = d.negocios.find((n) => n.id === c.negocioId)
      lista.push({
        id: `ct-${c.id}`,
        tipo: 'entrada',
        valor: c.valorTotal,
        vencimento: fimDaCompetencia(c.competencia),
        estimado: true,
        descricao: negocio ? tituloDoImovel(negocio.imovelId) : 'Venda fechada',
        quem: nomeDoMembro(c.corretorId),
        categoriaId: 'comissao-venda',
        origem: 'comissao',
        lancamento: null,
        destino: '/painel/negocios',
      })
    })

  return lista.sort((a, b) => (a.vencimento < b.vencimento ? -1 : a.vencimento > b.vencimento ? 1 : 0))
}

/** Vencida, vence nos próximos sete dias, ou depois disso. */
export type Prazo = 'vencida' | 'semana' | 'depois'

export function prazoDe(conta: Conta, hoje = hojeISO()): Prazo {
  if (conta.vencimento < hoje) return 'vencida'
  return diferencaDias(hoje, conta.vencimento) <= 7 ? 'semana' : 'depois'
}

export function somarContas(lista: Conta[], tipo: TipoLancamento): number {
  return lista.filter((c) => c.tipo === tipo).reduce((s, c) => s + c.valor, 0)
}

/* ------------------------------------------------------------------ *
 *  Peneira
 * ------------------------------------------------------------------ */

export type Peneira = {
  /** AAAA-MM-DD, inclusive. */
  de: string
  ate: string
  tipo: TipoLancamento | 'tudo'
  /** Id de categoria, ou vazio para todas. */
  categoria: string
  busca: string
}

export function filtrar(lista: Movimento[], p: Peneira): Movimento[] {
  const busca = p.busca.trim().toLowerCase()
  return lista.filter((m) => {
    if (m.data < p.de || m.data > p.ate) return false
    if (p.tipo !== 'tudo' && m.tipo !== p.tipo) return false
    if (p.categoria && m.categoriaId !== p.categoria) return false
    if (!busca) return true
    const palha = `${m.descricao} ${m.quem} ${nomeCategoria(m.categoriaId)}`.toLowerCase()
    return palha.includes(busca)
  })
}

export type Totais = { entrou: number; saiu: number; sobrou: number }

export function totais(lista: Movimento[]): Totais {
  const entrou = lista.filter((m) => m.tipo === 'entrada').reduce((s, m) => s + m.valor, 0)
  const saiu = lista.filter((m) => m.tipo === 'saida').reduce((s, m) => s + m.valor, 0)
  return { entrou, saiu, sobrou: entrou - saiu }
}

/** O resultado de um mês, para o gráfico de barras do caixa. */
export function totaisDoMes(lista: Movimento[], competencia: string): Totais {
  return totais(lista.filter((m) => competenciaDe(m.data) === competencia))
}

/** Quanto cada categoria somou, da maior para a menor. */
export function porCategoria(
  lista: Movimento[],
  tipo: TipoLancamento,
): Array<{ id: string; nome: string; valor: number }> {
  const mapa = new Map<string, number>()
  lista
    .filter((m) => m.tipo === tipo)
    .forEach((m) => mapa.set(m.categoriaId, (mapa.get(m.categoriaId) ?? 0) + m.valor))
  return [...mapa.entries()]
    .map(([id, valor]) => ({ id, nome: nomeCategoria(id), valor }))
    .sort((a, b) => b.valor - a.valor)
}

/* ------------------------------------------------------------------ *
 *  Saída para planilha
 * ------------------------------------------------------------------ */

const ORIGEM_POR_EXTENSO: Record<OrigemMovimento, string> = {
  manual: 'Digitado',
  comissao: 'Venda (Negócios)',
  'comissao-corretor': 'Venda (Negócios)',
  taxa: 'Aluguel (Locação)',
  repasse: 'Aluguel (Locação)',
}

/**
 * CSV que o Excel brasileiro abre sem perguntar nada: ponto e vírgula
 * entre as colunas, vírgula no centavo e quebra de linha do Windows.
 * Quem recebe o arquivo normalmente é o contador.
 */
export function paraCSV(lista: Movimento[]): string {
  const limpar = (texto: string) => `"${(texto ?? '').replace(/"/g, '""')}"`
  const moeda = (valor: number) => valor.toFixed(2).replace('.', ',')

  const linhas = [
    ['Data', 'Tipo', 'Categoria', 'Descrição', 'Quem', 'Origem', 'Valor'].join(';'),
    ...lista.map((m) =>
      [
        m.data.split('-').reverse().join('/'),
        m.tipo === 'entrada' ? 'Entrada' : 'Saída',
        limpar(nomeCategoria(m.categoriaId)),
        limpar(m.descricao),
        limpar(m.quem),
        ORIGEM_POR_EXTENSO[m.origem],
        moeda(m.tipo === 'entrada' ? m.valor : -m.valor),
      ].join(';'),
    ),
  ]

  return linhas.join('\r\n')
}
