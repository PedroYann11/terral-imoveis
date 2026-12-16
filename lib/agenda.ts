/**
 * Quando dá para visitar.
 *
 * Uma função só decide os horários — e é a mesma que a tela usa para
 * mostrar as opções e para recusar uma gravação. Se mostrar e validar
 * fossem contas diferentes, um dia elas discordariam e dois clientes
 * apareceriam no mesmo imóvel às 15h.
 *
 * Quando o banco entrar, isto vira função SQL e o `EXCLUDE` do Postgres
 * segura o resto: o navegador deixa de ser a última palavra.
 */

import { diaDaSemanaNumero, hojeISO, somarDias } from './formato'
import type { Dados, Visita } from './tipos'

export type Vaga = {
  /** HH:MM */
  hora: string
  livre: boolean
  /** Por que não dá, quando não dá. */
  motivo?: string
}

const emMinutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5))

const emHoras = (minutos: number) =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`

/** Visitas que seguram agenda: cancelada e falta não seguram. */
const ocupam = (v: Visita) => v.status !== 'cancelada' && v.status !== 'faltou'

/**
 * O dia está aberto? Devolve o motivo quando não está, para a tela
 * dizer "domingo a corretora não abre" em vez de só sumir com as horas.
 */
export function diaFechado(d: Dados, data: string): string | null {
  if (d.aparencia.bloqueios.includes(data)) return 'Dia bloqueado na agenda (feriado ou equipe fora).'
  const horario = d.aparencia.horarios.find((h) => h.dia === diaDaSemanaNumero(data))
  if (!horario || !horario.aberto) return 'A corretora não atende nesse dia da semana.'
  if (data < hojeISO()) return 'Essa data já passou.'
  return null
}

/**
 * As vagas do dia para um corretor. Sem corretor, considera a agenda de
 * toda a equipe: uma hora só fica ocupada quando ninguém está livre.
 *
 * `ignorar` é o id da visita que está sendo editada — senão ela
 * apareceria como conflito consigo mesma.
 */
export function vagasDoDia(
  d: Dados,
  data: string,
  corretorId: string,
  ignorar?: string,
): Vaga[] {
  const fechado = diaFechado(d, data)
  if (fechado) return []

  const horario = d.aparencia.horarios.find((h) => h.dia === diaDaSemanaNumero(data))
  if (!horario) return []

  const passo = d.aparencia.intervaloVisita || 60
  const inicio = emMinutos(horario.inicio)
  const fim = emMinutos(horario.fim)

  const corretores = corretorId
    ? [corretorId]
    : d.membros.filter((m) => m.ativo && m.nivel !== 'atendimento').map((m) => m.id)

  const doDia = d.visitas.filter((v) => v.data === data && ocupam(v) && v.id !== ignorar)

  // A hora do relógio só entra no navegador. No servidor seria outra, e a
  // tela voltaria diferente na hidratação.
  const agora =
    typeof window !== 'undefined' && hojeISO() === data
      ? new Date().getHours() * 60 + new Date().getMinutes()
      : -1

  const vagas: Vaga[] = []
  for (let minuto = inicio; minuto + passo <= fim; minuto += passo) {
    const hora = emHoras(minuto)

    if (minuto <= agora) {
      vagas.push({ hora, livre: false, motivo: 'Horário já passou.' })
      continue
    }

    const ocupado = corretores.every((id) =>
      doDia.some((v) => v.corretorId === id && v.hora === hora),
    )
    vagas.push(
      ocupado
        ? {
            hora,
            livre: false,
            motivo: corretorId
              ? 'Esse corretor já tem visita nessa hora.'
              : 'Toda a equipe já tem visita nessa hora.',
          }
        : { hora, livre: true },
    )
  }
  return vagas
}

/** A mesma conta, do lado de quem grava. A tela não decide sozinha. */
export function podeMarcar(
  d: Dados,
  data: string,
  hora: string,
  corretorId: string,
  ignorar?: string,
): string | null {
  const fechado = diaFechado(d, data)
  if (fechado) return fechado
  const vaga = vagasDoDia(d, data, corretorId, ignorar).find((v) => v.hora === hora)
  if (!vaga) return 'Esse horário está fora do expediente.'
  if (!vaga.livre) return vaga.motivo ?? 'Horário ocupado.'
  return null
}

/** Os próximos dias que têm pelo menos uma vaga: o atalho do atendimento. */
export function proximosDiasComVaga(d: Dados, quantos = 14, apartirDe = hojeISO()): string[] {
  const dias: string[] = []
  for (let i = 0; i < 60 && dias.length < quantos; i += 1) {
    const dia = somarDias(apartirDe, i)
    if (!diaFechado(d, dia)) dias.push(dia)
  }
  return dias
}
