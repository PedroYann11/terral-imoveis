'use client'

import { useMemo, useState } from 'react'
import { avisar } from './Aviso'
import { agendaDoDia } from '@/lib/agenda'
import {
  DIAS_SEMANA,
  dataExtenso,
  diaDaSemana,
  emailValido,
  hojeISO,
  mascaraTelefone,
  somarDias,
  telefoneValido,
} from '@/lib/masks'
import { marcarVisita } from '@/lib/store'
import { useLoja } from '@/lib/useLoja'
import type { Imovel } from '@/lib/tipos'

type Erros = Partial<Record<'nome' | 'telefone' | 'email' | 'hora', string>>

export default function AgendarVisita({ imovel }: { imovel: Imovel }) {
  const { disponibilidade, bloqueios, visitas } = useLoja()
  const hoje = hojeISO()

  const [data, setData] = useState(() => proximoDiaUtil(hoje, disponibilidade, bloqueios))
  const [hora, setHora] = useState('')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erros, setErros] = useState<Erros>({})
  const [protocolo, setProtocolo] = useState('')

  const agenda = useMemo(
    () => agendaDoDia(data, disponibilidade, bloqueios, visitas),
    [data, disponibilidade, bloqueios, visitas],
  )

  function enviar() {
    const novos: Erros = {}
    if (nome.trim().length < 3) novos.nome = 'Escreva o nome completo.'
    if (!telefoneValido(telefone)) novos.telefone = 'Faltam dígitos no telefone.'
    if (!emailValido(email)) novos.email = 'Confira o e-mail.'
    if (!hora) novos.hora = 'Escolha um horário.'
    setErros(novos)
    if (Object.keys(novos).length) return

    const visita = marcarVisita({
      imovelId: imovel.id,
      nome: nome.trim(),
      telefone,
      email: email.trim(),
      data,
      hora,
      mensagem: mensagem.trim(),
    })
    setProtocolo(visita.id.slice(-6).toUpperCase())
    avisar('Visita marcada. A equipe confirma pelo WhatsApp.')
  }

  /* Padrão 8: fecha o funil com a identidade da marca, não com um alert. */
  if (protocolo) {
    return (
      <div className="confirmacao">
        <h3>Visita marcada</h3>
        <p>
          {DIAS_SEMANA[diaDaSemana(data)]}, {dataExtenso(data)}, às {hora}, no {imovel.codigo}.
          Um corretor confirma pelo WhatsApp até o fim do dia.
        </p>
        <span className="protocolo">Protocolo {protocolo}</span>
        <div style={{ marginTop: 22 }}>
          <button
            className="botao claro"
            onClick={() => {
              setProtocolo('')
              setHora('')
              setNome('')
              setTelefone('')
              setEmail('')
              setMensagem('')
            }}
          >
            Marcar outra visita
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <label className="campo">
        <span>Dia da visita</span>
        <input
          type="date"
          value={data}
          min={hoje}
          max={somarDias(hoje, 60)}
          onChange={(e) => {
            setData(e.target.value)
            setHora('')
          }}
        />
      </label>

      {agenda.situacao === 'aberto' ? (
        <div className="campo">
          <span>Horários livres em {dataExtenso(data)}</span>
          <div className="horarios">
            {agenda.horarios.map((h) => (
              <button
                key={h}
                type="button"
                className="horario"
                aria-pressed={hora === h}
                onClick={() => setHora(h)}
              >
                {h}
              </button>
            ))}
          </div>
          {erros.hora && <em className="erro">{erros.hora}</em>}
        </div>
      ) : (
        <div className="sem-horario">
          <strong>Sem horário em {dataExtenso(data)}</strong>
          <p>{agenda.motivo}</p>
          <button
            className="botao contorno pequeno"
            style={{ marginTop: 14 }}
            onClick={() => {
              setData(proximoDiaUtil(somarDias(data, 1), disponibilidade, bloqueios))
              setHora('')
            }}
          >
            Ver o próximo dia com vaga
          </button>
        </div>
      )}

      <div className="dupla">
        <label className="campo">
          <span>Seu nome</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Maria Alencar" />
          {erros.nome && <em className="erro">{erros.nome}</em>}
        </label>

        <label className="campo">
          <span>WhatsApp</span>
          <input
            value={telefone}
            inputMode="numeric"
            onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
            placeholder="(88) 9 9271-7158"
          />
          {erros.telefone && <em className="erro">{erros.telefone}</em>}
        </label>
      </div>

      <label className="campo">
        <span>E-mail</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@email.com"
        />
        {erros.email && <em className="erro">{erros.email}</em>}
      </label>

      <label className="campo">
        <span>Quer avisar alguma coisa? (opcional)</span>
        <textarea
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Vou levar meu pai, que anda com bengala."
        />
      </label>

      <button className="botao" style={{ width: '100%' }} onClick={enviar} disabled={agenda.situacao !== 'aberto'}>
        Marcar visita
      </button>
      <p style={{ marginTop: 12, fontSize: 13, color: 'var(--texto-suave)' }}>
        Demonstração de portfólio: a visita fica salva no seu navegador e aparece
        na agenda do painel.
      </p>
    </div>
  )
}

/** Anda no calendário até achar um dia que a imobiliária atende. */
function proximoDiaUtil(
  inicio: string,
  disponibilidade: Record<number, { aberto: boolean }>,
  bloqueios: string[],
): string {
  let data = inicio
  for (let i = 0; i < 30; i += 1) {
    const dia = disponibilidade?.[diaDaSemana(data)]
    if (dia?.aberto && !bloqueios?.includes(data)) return data
    data = somarDias(data, 1)
  }
  return inicio
}
