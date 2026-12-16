/** Formatação e contas de data. Sem dependência de nada. */

/* ---------------- dinheiro ---------------- */

export function reais(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}

export function reaisCentavos(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

/** 890000 → "890 mil" · 1250000 → "1,25 mi". Para cartão e gráfico. */
export function valorCurto(valor: number): string {
  if (valor >= 1_000_000) {
    const mi = valor / 1_000_000
    return `${mi.toLocaleString('pt-BR', { maximumFractionDigits: mi < 10 ? 2 : 1 })} mi`
  }
  if (valor >= 1_000) return `${Math.round(valor / 1_000)} mil`
  return String(valor)
}

export function percentual(valor: number, casas = 1): string {
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: casas })}%`
}

/* ---------------- telefone ---------------- */

export function telefone(bruto: string): string {
  const d = bruto.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`
}

/** Só os dígitos com o 55 na frente, para montar o link do WhatsApp. */
export function paraWhatsapp(bruto: string): string {
  const d = bruto.replace(/\D/g, '')
  return d.startsWith('55') ? d : `55${d}`
}

/* ---------------- datas ---------------- */

/**
 * Hoje em AAAA-MM-DD, **sempre no fuso do Cariri**.
 *
 * Não use o fuso do navegador: o servidor roda em UTC e, depois das 21h,
 * ele vira o dia antes do celular de quem está olhando. Isso daria datas
 * diferentes no servidor e no navegador — e o React reclama da hidratação.
 */
export function hojeISO(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date())
}

export function somarDias(iso: string, dias: number): string {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + dias)
  return d.toISOString().slice(0, 10)
}

export function somarMeses(iso: string, meses: number): string {
  const d = new Date(`${iso}T12:00:00`)
  d.setMonth(d.getMonth() + meses)
  return d.toISOString().slice(0, 10)
}

/** Diferença em dias: positiva se `b` vem depois de `a`. */
export function diferencaDias(a: string, b: string): number {
  const ms = new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()
  return Math.round(ms / 86_400_000)
}

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

const MESES_CURTO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** "2026-12-16" → "16/12" */
export function dataCurta(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
}

/** "2026-12-16" → "16/12/2026" */
export function data(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`
}

/** "2026-12-16" → "16 de dezembro" */
export function dataPorExtenso(iso: string): string {
  return `${Number(iso.slice(8, 10))} de ${MESES[Number(iso.slice(5, 7)) - 1]}`
}

/** "2026-12" → "dez/26" */
export function competenciaCurta(competencia: string): string {
  return `${MESES_CURTO[Number(competencia.slice(5, 7)) - 1]}/${competencia.slice(2, 4)}`
}

/** "2026-12" → "dezembro de 2026" */
export function competenciaPorExtenso(competencia: string): string {
  return `${MESES[Number(competencia.slice(5, 7)) - 1]} de ${competencia.slice(0, 4)}`
}

export function diaDaSemana(iso: string): string {
  return DIAS[new Date(`${iso}T12:00:00`).getDay()]
}

export function diaDaSemanaNumero(iso: string): number {
  return new Date(`${iso}T12:00:00`).getDay()
}

/** "hoje", "amanhã", "em 3 dias", "há 2 dias". */
export function quando(iso: string, referencia = hojeISO()): string {
  const d = diferencaDias(referencia, iso)
  if (d === 0) return 'hoje'
  if (d === 1) return 'amanhã'
  if (d === -1) return 'ontem'
  if (d > 0) return `em ${d} dias`
  return `há ${-d} dias`
}

/** A competência (AAAA-MM) de uma data. */
export function competenciaDe(iso: string): string {
  return iso.slice(0, 7)
}

/** As N competências que terminam em `fim`, da mais antiga para a mais nova. */
export function competenciasAte(fim: string, quantidade: number): string[] {
  const lista: string[] = []
  for (let i = quantidade - 1; i >= 0; i -= 1) {
    lista.push(competenciaDe(somarMeses(`${fim}-01`, -i)))
  }
  return lista
}

/* ---------------- variação entre meses ---------------- */

export type Variacao = {
  /** Diferença percentual. 0 quando não dá para comparar. */
  percentual: number
  /** "+20%", "−9%", "igual", "novo". */
  texto: string
  /** 'subiu' | 'desceu' | 'igual' — a cor quem decide é a tela. */
  sentido: 'subiu' | 'desceu' | 'igual'
}

export function variacao(atual: number, anterior: number): Variacao {
  if (anterior === 0 && atual === 0) return { percentual: 0, texto: 'igual', sentido: 'igual' }
  if (anterior === 0) return { percentual: 100, texto: 'novo', sentido: 'subiu' }
  const p = ((atual - anterior) / Math.abs(anterior)) * 100
  const arredondado = Math.round(p)
  if (arredondado === 0) return { percentual: 0, texto: 'igual', sentido: 'igual' }
  return {
    percentual: arredondado,
    texto: `${arredondado > 0 ? '+' : '−'}${Math.abs(arredondado)}%`,
    sentido: arredondado > 0 ? 'subiu' : 'desceu',
  }
}

/* ---------------- texto ---------------- */

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/)
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0]
}

/** "1 visita" / "4 visitas", sem o "(s)" feio. */
export function plural(quantidade: number, singular: string, plural_: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural_}`
}

/** Número com separador de milhar: 1200 → "1.200". */
export function numero(valor: number): string {
  return valor.toLocaleString('pt-BR')
}
