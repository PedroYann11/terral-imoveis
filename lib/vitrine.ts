/**
 * O que o site público pode ver.
 *
 * Esta é a porta estreita: a vitrine nunca recebe `Dados` inteiro. Ela pede
 * aqui, e aqui devolve-se uma cópia **sem** proprietário, sem corretor, sem
 * contrato, sem valor de comissão — só as colunas que podem ir para a rua.
 *
 * Com banco, este arquivo vira uma função `SECURITY DEFINER` com as mesmas
 * colunas em lista branca, e o visitante (`anon`) não faz SELECT em tabela
 * nenhuma. Filtrar no navegador não é segurança; é o desenho que já deixa a
 * troca pronta.
 */

import type { Dados, Imovel, TipoImovel } from './tipos'

export type ImovelPublico = {
  id: string
  codigo: string
  titulo: string
  tipo: TipoImovel
  finalidade: 'venda' | 'aluguel'
  situacao: 'disponivel' | 'reservado'
  preco: number
  condominio: number
  iptu: number
  quartos: number
  suites: number
  banheiros: number
  vagas: number
  area: number
  areaTerreno: number
  bairro: string
  cidade: string
  /** Rua sem número: o número só depois do contato. */
  regiao: string
  lat: number
  lng: number
  descricao: string
  destaques: string[]
  fotos: string[]
  destaque: boolean
  criadoEm: string
}

/** Só o que está de pé para o público: ativo e ainda não vendido nem alugado. */
function visivel(i: Imovel): boolean {
  return i.ativo && (i.situacao === 'disponivel' || i.situacao === 'reservado')
}

function recortar(i: Imovel): ImovelPublico {
  return {
    id: i.id,
    codigo: i.codigo,
    titulo: i.titulo,
    tipo: i.tipo,
    finalidade: i.finalidade,
    situacao: i.situacao as 'disponivel' | 'reservado',
    preco: i.preco,
    condominio: i.condominio,
    iptu: i.iptu,
    quartos: i.quartos,
    suites: i.suites,
    banheiros: i.banheiros,
    vagas: i.vagas,
    area: i.area,
    areaTerreno: i.areaTerreno,
    bairro: i.bairro,
    cidade: i.cidade,
    // O endereço completo não vai para a rua: vira o bairro e a cidade.
    regiao: `${i.bairro}, ${i.cidade}`,
    lat: i.lat,
    lng: i.lng,
    descricao: i.descricao,
    destaques: i.destaques,
    fotos: i.fotos,
    destaque: i.destaque,
    criadoEm: i.criadoEm,
  }
}

export function imoveisPublicos(dados: Dados): ImovelPublico[] {
  return dados.imoveis.filter(visivel).map(recortar)
}

export function imovelPublico(dados: Dados, codigo: string): ImovelPublico | null {
  const achado = dados.imoveis.find(
    (i) => i.codigo.toLowerCase() === codigo.toLowerCase() && visivel(i),
  )
  return achado ? recortar(achado) : null
}

/* ------------------------------------------------------------------ *
 *  Peneira da vitrine
 * ------------------------------------------------------------------ */

export type Filtro = {
  finalidade: 'venda' | 'aluguel' | ''
  cidade: string
  tipo: TipoImovel | ''
  quartos: number
  precoAte: number
  termo: string
}

export const FILTRO_VAZIO: Filtro = {
  finalidade: '',
  cidade: '',
  tipo: '',
  quartos: 0,
  precoAte: 0,
  termo: '',
}

export function peneirar(lista: ImovelPublico[], f: Filtro): ImovelPublico[] {
  const termo = f.termo.trim().toLowerCase()
  return lista.filter((i) => {
    if (f.finalidade && i.finalidade !== f.finalidade) return false
    if (f.cidade && i.cidade !== f.cidade) return false
    if (f.tipo && i.tipo !== f.tipo) return false
    if (f.quartos && i.quartos < f.quartos) return false
    if (f.precoAte && i.preco > f.precoAte) return false
    if (
      termo &&
      !`${i.titulo} ${i.bairro} ${i.cidade} ${i.codigo}`.toLowerCase().includes(termo)
    ) {
      return false
    }
    return true
  })
}

/** Leitura do endereço: `?venda=1&cidade=Crato`. Tudo some num link só. */
export function filtroDaBusca(busca: URLSearchParams): Filtro {
  return {
    finalidade: (busca.get('fin') as Filtro['finalidade']) || '',
    cidade: busca.get('cidade') || '',
    tipo: (busca.get('tipo') as Filtro['tipo']) || '',
    quartos: Number(busca.get('quartos') || 0),
    precoAte: Number(busca.get('ate') || 0),
    termo: busca.get('q') || '',
  }
}

export function buscaDoFiltro(f: Filtro): string {
  const p = new URLSearchParams()
  if (f.finalidade) p.set('fin', f.finalidade)
  if (f.cidade) p.set('cidade', f.cidade)
  if (f.tipo) p.set('tipo', f.tipo)
  if (f.quartos) p.set('quartos', String(f.quartos))
  if (f.precoAte) p.set('ate', String(f.precoAte))
  if (f.termo) p.set('q', f.termo)
  const s = p.toString()
  return s ? `?${s}` : ''
}

/* ------------------------------------------------------------------ *
 *  Rótulos da vitrine
 * ------------------------------------------------------------------ */

export const NOME_TIPO: Record<TipoImovel, string> = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  terreno: 'Terreno',
  comercial: 'Comercial',
  rural: 'Chácara e sítio',
}

export const NOME_TIPO_PLURAL: Record<TipoImovel, string> = {
  casa: 'Casas',
  apartamento: 'Apartamentos',
  terreno: 'Terrenos',
  comercial: 'Pontos comerciais',
  rural: 'Chácaras e sítios',
}

/* ------------------------------------------------------------------ *
 *  A equipe que vai para a rua
 * ------------------------------------------------------------------ */

export type CorretorPublico = {
  id: string
  nome: string
  creci: string
  telefone: string
  cor: string
  desde: string
}

/**
 * Só quem está na ativa e tem CRECI. Nem e-mail, nem nível, nem carteira:
 * a vitrine mostra quem atende, não como a corretora se organiza.
 */
export function equipePublica(dados: Dados): CorretorPublico[] {
  return dados.membros
    .filter((m) => m.ativo && m.creci)
    .map((m) => ({
      id: m.id,
      nome: m.nome,
      creci: m.creci,
      telefone: m.telefone,
      cor: m.cor,
      desde: m.entrouEm,
    }))
    .sort((a, b) => a.desde.localeCompare(b.desde))
}
