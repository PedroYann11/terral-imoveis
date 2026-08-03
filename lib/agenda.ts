import { diaDaSemana } from './masks'
import type { Disponibilidade, Visita } from './tipos'

const minutos = (hhmm: string) => {
  const [h, m] = (hhmm ?? '').split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

const relogio = (total: number) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`

export type Agenda =
  | { situacao: 'fechado'; motivo: string; horarios: [] }
  | { situacao: 'bloqueado'; motivo: string; horarios: [] }
  | { situacao: 'lotado'; motivo: string; horarios: [] }
  | { situacao: 'aberto'; motivo: ''; horarios: string[] }

/**
 * Devolve os horários livres de um dia — e, quando não há nenhum,
 * diz por quê. A tela de "sem horário" merece o mesmo capricho da de
 * horário disponível.
 */
export function agendaDoDia(
  data: string,
  disponibilidade: Disponibilidade,
  bloqueios: string[],
  visitas: Visita[],
): Agenda {
  if (!data) return { situacao: 'fechado', motivo: 'Escolha uma data para ver os horários.', horarios: [] }

  if ((bloqueios ?? []).includes(data)) {
    return { situacao: 'bloqueado', motivo: 'A equipe não faz visitas nesta data.', horarios: [] }
  }

  const dia = disponibilidade?.[diaDaSemana(data)]
  if (!dia || !dia.aberto) {
    return { situacao: 'fechado', motivo: 'Não atendemos neste dia da semana.', horarios: [] }
  }

  const passo = dia.intervalo > 0 ? dia.intervalo : 60
  const todos: string[] = []
  for (let t = minutos(dia.inicio); t + passo <= minutos(dia.fim) + 1; t += passo) {
    todos.push(relogio(t))
  }

  const ocupados = new Set(
    (visitas ?? [])
      .filter((v) => v.data === data && v.status !== 'cancelada')
      .map((v) => v.hora),
  )
  const livres = todos.filter((h) => !ocupados.has(h))

  if (!livres.length) {
    return { situacao: 'lotado', motivo: 'Todos os horários deste dia já foram marcados.', horarios: [] }
  }
  return { situacao: 'aberto', motivo: '', horarios: livres }
}
