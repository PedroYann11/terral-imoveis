/** Funções puras de máscara/formatação. Aplicadas no onChange do input. */

const digitos = (valor: string) => (valor ?? '').replace(/\D/g, '')

/** (88) 9 9271-7158 */
export function mascaraTelefone(valor: string): string {
  const d = digitos(valor).slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 3) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`
}

export function telefoneValido(valor: string): boolean {
  return digitos(valor).length === 11
}

export function apenasDigitos(valor: string): string {
  return digitos(valor)
}

/** Digita "450000" e vê "R$ 450.000". Guarda o número puro em separado. */
export function mascaraMoeda(valor: string | number): string {
  const n = typeof valor === 'number' ? valor : Number(digitos(String(valor)))
  if (!Number.isFinite(n) || n === 0) return ''
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

export function numeroDaMoeda(valor: string): number {
  const n = Number(digitos(valor))
  return Number.isFinite(n) ? n : 0
}

export function emailValido(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((valor ?? '').trim())
}

/** R$ 450.000 — preços de imóvel não pedem centavos. */
export function reais(valor: number): string {
  const n = Number.isFinite(valor) ? valor : 0
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

/** 12 de março */
export function dataExtenso(iso: string): string {
  const [ano, mes, dia] = (iso ?? '').split('-').map(Number)
  if (!ano || !mes || !dia) return iso ?? ''
  const nomes = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ]
  return `${dia} de ${nomes[mes - 1] ?? ''}`
}

/** 12/03/2026 */
export function dataCurta(iso: string): string {
  const [ano, mes, dia] = (iso ?? '').split('-')
  if (!ano || !mes || !dia) return iso ?? ''
  return `${dia}/${mes}/${ano}`
}

export const DIAS_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** Dia da semana de uma data AAAA-MM-DD sem sofrer com fuso horário. */
export function diaDaSemana(iso: string): number {
  const [ano, mes, dia] = (iso ?? '').split('-').map(Number)
  if (!ano || !mes || !dia) return 0
  return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()
}

export function hojeISO(): string {
  const agora = new Date()
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function somarDias(iso: string, dias: number): string {
  const [ano, mes, dia] = (iso ?? '').split('-').map(Number)
  const base = new Date(Date.UTC(ano || 1970, (mes || 1) - 1, dia || 1))
  base.setUTCDate(base.getUTCDate() + dias)
  return base.toISOString().slice(0, 10)
}
