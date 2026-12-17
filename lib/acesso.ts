/**
 * Permissão num lugar só.
 *
 * Nenhuma tela decide o que alguém pode ver: cada uma recebe os dados **já
 * cortados** por `dadosVisiveis()`. Quando o Supabase entrar, a RLS repete
 * exatamente estas funções no banco — filtro no navegador NÃO é segurança,
 * é conveniência. A fronteira de verdade será a RLS.
 */

import type { Dados, Membro, Nivel } from './tipos'

/* ------------------------------------------------------------------ *
 *  O que cada nível pode fazer
 * ------------------------------------------------------------------ */

export type Permissao =
  /** Ver qualquer valor: comissão, repasse, inadimplência, faturamento. */
  | 'ver-dinheiro'
  /** Ver a carteira inteira, não só a própria. */
  | 'ver-tudo'
  /** Cadastrar, editar e arquivar imóvel. */
  | 'editar-imovel'
  /** Marcar, confirmar e cancelar visita. */
  | 'gerir-visita'
  /** Mexer no funil de venda e nas propostas. */
  | 'gerir-negocio'
  /** Contrato de locação, carnê e repasse. */
  | 'gerir-locacao'
  /** Trocar cor, texto, banner, taxa — o painel de aparência. */
  | 'editar-aparencia'
  /** Cadastrar e remover gente da equipe. */
  | 'gerir-equipe'

const PERMISSOES: Record<Nivel, Permissao[]> = {
  dono: [
    'ver-dinheiro',
    'ver-tudo',
    'editar-imovel',
    'gerir-visita',
    'gerir-negocio',
    'gerir-locacao',
    'editar-aparencia',
    'gerir-equipe',
  ],
  corretor: ['editar-imovel', 'gerir-visita', 'gerir-negocio'],
  atendimento: ['ver-tudo', 'gerir-visita'],
}

export function pode(membro: Membro | null, permissao: Permissao): boolean {
  if (!membro || !membro.ativo) return false
  return PERMISSOES[membro.nivel].includes(permissao)
}

/* ------------------------------------------------------------------ *
 *  O corte dos dados
 * ------------------------------------------------------------------ */

/**
 * Devolve os mesmos `Dados`, com dentro só o que este membro pode ver.
 *
 * - **dono**: tudo.
 * - **corretor**: os imóveis dele, as pessoas dele, e tudo que pendura nesses
 *   imóveis. Dinheiro só o próprio: a comissão dele, não a da casa.
 * - **atendimento**: a carteira inteira (precisa, para marcar visita de
 *   qualquer imóvel) e as pessoas, mas **nenhuma** linha de dinheiro:
 *   negócio, contrato, carnê, repasse e comissão vêm vazios.
 */
export function dadosVisiveis(dados: Dados, membro: Membro | null): Dados {
  if (!membro || !membro.ativo) return vazio(dados)

  if (membro.nivel === 'dono') return dados

  if (membro.nivel === 'atendimento') {
    return {
      ...dados,
      negocios: [],
      contratos: [],
      parcelas: [],
      repasses: [],
      comissoes: [],
      // O caixa é da corretora: nem o atendimento nem o corretor veem.
      lancamentos: [],
    }
  }

  // corretor
  const meusImoveis = dados.imoveis.filter((i) => i.corretorId === membro.id)
  const idsImoveis = new Set(meusImoveis.map((i) => i.id))

  const minhasVisitas = dados.visitas.filter(
    (v) => v.corretorId === membro.id || idsImoveis.has(v.imovelId),
  )
  const meusNegocios = dados.negocios.filter(
    (n) => n.corretorId === membro.id || idsImoveis.has(n.imovelId),
  )
  const meusContratos = dados.contratos.filter(
    (c) => c.corretorId === membro.id || idsImoveis.has(c.imovelId),
  )
  const idsContratos = new Set(meusContratos.map((c) => c.id))
  const idsNegocios = new Set(meusNegocios.map((n) => n.id))

  // As pessoas dele + quem aparece em algo dele (senão a visita fica sem nome).
  const idsPessoas = new Set<string>(
    dados.pessoas.filter((p) => p.corretorId === membro.id).map((p) => p.id),
  )
  minhasVisitas.forEach((v) => idsPessoas.add(v.pessoaId))
  meusNegocios.forEach((n) => idsPessoas.add(n.pessoaId))
  meusImoveis.forEach((i) => idsPessoas.add(i.proprietarioId))
  meusContratos.forEach((c) => {
    idsPessoas.add(c.inquilinoId)
    idsPessoas.add(c.proprietarioId)
  })

  return {
    ...dados,
    imoveis: meusImoveis,
    pessoas: dados.pessoas.filter((p) => idsPessoas.has(p.id)),
    visitas: minhasVisitas,
    negocios: meusNegocios,
    contratos: meusContratos,
    parcelas: dados.parcelas.filter((p) => idsContratos.has(p.contratoId)),
    // Repasse é dinheiro do proprietário com a casa: o corretor não vê.
    repasses: [],
    // Só a comissão dele, e só a parte dele.
    comissoes: dados.comissoes
      .filter((c) => c.corretorId === membro.id && idsNegocios.has(c.negocioId))
      .map((c) => ({ ...c, parteCorretora: 0, valorTotal: c.parteCorretor })),
    lancamentos: [],
  }
}

function vazio(dados: Dados): Dados {
  return {
    membros: [],
    imoveis: [],
    pessoas: [],
    visitas: [],
    negocios: [],
    contratos: [],
    parcelas: [],
    repasses: [],
    comissoes: [],
    lancamentos: [],
    aparencia: dados.aparencia,
  }
}

/* ------------------------------------------------------------------ *
 *  Rótulos
 * ------------------------------------------------------------------ */

export const NOME_NIVEL: Record<Nivel, string> = {
  dono: 'Dono',
  corretor: 'Corretor',
  atendimento: 'Atendimento',
}

export const EXPLICA_NIVEL: Record<Nivel, string> = {
  dono: 'Vê e edita tudo, inclusive o financeiro, a equipe e a aparência do site.',
  corretor: 'Vê só os imóveis e os clientes dele. Do dinheiro, só a própria comissão.',
  atendimento: 'Recepção: marca visita e cadastra interessado. Não vê valor nenhum.',
}

/** As seções do painel que cada nível enxerga, na ordem do menu. */
export type Secao =
  | 'inicio'
  | 'imoveis'
  | 'pessoas'
  | 'visitas'
  | 'negocios'
  | 'locacao'
  | 'financeiro'
  | 'aparencia'
  | 'equipe'

const SECOES: Record<Nivel, Secao[]> = {
  dono: [
    'inicio',
    'imoveis',
    'pessoas',
    'visitas',
    'negocios',
    'locacao',
    'financeiro',
    'aparencia',
    'equipe',
  ],
  corretor: ['inicio', 'imoveis', 'pessoas', 'visitas', 'negocios'],
  atendimento: ['inicio', 'imoveis', 'pessoas', 'visitas'],
}

export function secoesDe(membro: Membro | null): Secao[] {
  if (!membro || !membro.ativo) return []
  return SECOES[membro.nivel]
}

export function podeVerSecao(membro: Membro | null, secao: Secao): boolean {
  return secoesDe(membro).includes(secao)
}
