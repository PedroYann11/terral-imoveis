'use client'

import { useMemo, useState } from 'react'
import Icone from '@/components/base/Icone'
import { useArmazem } from '@/lib/dados/armazem'
import { podeMarcar, proximosDiasComVaga, vagasDoDia } from '@/lib/agenda'
import { diaDaSemana, dataCurta } from '@/lib/formato'
import { linkWhatsapp, mensagemPorId, montarMensagem } from '@/lib/mensagens'
import type { ImovelPublico } from '@/lib/vitrine'

/**
 * Marcar visita pelo site.
 *
 * A mesma função que desenha os horários no painel (`lib/agenda.ts`)
 * desenha os daqui, e a mesma recusa a gravação. Horário que some do
 * painel some do site no mesmo segundo — é por isso que a regra mora num
 * arquivo só.
 *
 * Com banco, este envio vira uma RPC `agendar_visita(p_tenant, ...)`: o
 * corretor é decidido no servidor e a constraint `EXCLUDE` é a palavra
 * final sobre dois agendamentos no mesmo horário.
 */
export default function MarcarVisita({ imovel }: { imovel: ImovelPublico }) {
  const { dados, acoes } = useArmazem()
  const [dia, definirDia] = useState('')
  const [hora, definirHora] = useState('')
  const [nome, definirNome] = useState('')
  const [telefone, definirTelefone] = useState('')
  const [pronto, marcarPronto] = useState<{ dia: string; hora: string } | null>(null)

  // Quem atende este imóvel não vai para a rua: é lido aqui, na hora de
  // gravar, como o servidor faria.
  const corretorId = dados.imoveis.find((i) => i.id === imovel.id)?.corretorId ?? ''

  const dias = useMemo(() => proximosDiasComVaga(dados, 10), [dados])
  const vagas = useMemo(
    () => (dia ? vagasDoDia(dados, dia, corretorId) : []),
    [dados, dia, corretorId],
  )

  const recusa = dia && hora ? podeMarcar(dados, dia, hora, corretorId) : null
  const completo = nome.trim().length > 2 && telefone.replace(/\D/g, '').length >= 10 && !!hora

  const enviar = () => {
    if (!completo || recusa) return
    const pessoa = acoes.novaPessoa({
      nome: nome.trim(),
      telefone: telefone.trim(),
      papeis: ['interessado'],
      origem: 'site',
      cidade: imovel.cidade,
      observacao: `Pediu visita ao ${imovel.codigo} pelo site.`,
    })
    acoes.marcarVisita({
      imovelId: imovel.id,
      pessoaId: pessoa.id,
      corretorId,
      data: dia,
      hora,
      canal: 'site',
      observacao: '',
      status: 'marcada',
    })
    marcarPronto({ dia, hora })
  }

  if (pronto) {
    const a = dados.aparencia
    const texto = montarMensagem(mensagemPorId('visita-confirmar', a.mensagens), {
      nome: nome.trim().split(' ')[0],
      imovel: `${imovel.titulo} (${imovel.codigo})`,
      data: dataCurta(pronto.dia),
      hora: pronto.hora,
      corretor: dados.membros.find((m) => m.id === corretorId)?.nome ?? 'um corretor nosso',
      corretora: a.nomeFantasia,
    })
    return (
      <div className="visita-pronta">
        <span className="visita-certo">
          <Icone nome="certo" tamanho={22} />
        </span>
        <h3>Visita pedida</h3>
        <p>
          {diaDaSemana(pronto.dia)}, {dataCurta(pronto.dia)}, às {pronto.hora}. A corretora confirma
          por WhatsApp — se preferir, puxe conversa agora.
        </p>
        <a
          className="botao destaque"
          href={linkWhatsapp(a.whatsapp, texto)}
          target="_blank"
          rel="noreferrer"
        >
          <Icone nome="whatsapp" tamanho={16} />
          Falar no WhatsApp
        </a>
        <p className="visita-nota">
          Na demonstração, esta visita já apareceu na agenda do painel.
        </p>
      </div>
    )
  }

  return (
    <div className="visita-caixa">
      <h3>Marcar uma visita</h3>
      <p className="visita-linha">Escolha o dia e a hora. Sem compromisso.</p>

      <div className="visita-dias">
        {dias.map((d) => (
          <button
            key={d}
            type="button"
            className={`visita-dia${d === dia ? ' atual' : ''}`}
            onClick={() => {
              definirDia(d)
              definirHora('')
            }}
          >
            <small>{diaDaSemana(d).slice(0, 3)}</small>
            <b>{dataCurta(d).slice(0, 5)}</b>
          </button>
        ))}
      </div>

      {dia && (
        <div className="visita-horas">
          {vagas.map((v) => (
            <button
              key={v.hora}
              type="button"
              className={`visita-hora${v.hora === hora ? ' atual' : ''}`}
              disabled={!v.livre}
              title={v.motivo}
              onClick={() => definirHora(v.hora)}
            >
              {v.hora}
            </button>
          ))}
          {vagas.length === 0 && <p className="visita-linha">Nada livre neste dia.</p>}
        </div>
      )}

      <label className="campo">
        <span>Seu nome</span>
        <input value={nome} onChange={(e) => definirNome(e.target.value)} placeholder="Nome e sobrenome" />
      </label>

      <label className="campo">
        <span>WhatsApp</span>
        <input
          value={telefone}
          onChange={(e) => definirTelefone(e.target.value)}
          placeholder="(88) 9 0000-0000"
          inputMode="tel"
        />
      </label>

      {recusa && (
        <p className="visita-recusa">
          <Icone nome="alerta" tamanho={14} />
          {recusa}
        </p>
      )}

      <button type="button" className="botao destaque" onClick={enviar} disabled={!completo || !!recusa}>
        Pedir a visita
        <Icone nome="seta-direita" tamanho={16} />
      </button>
    </div>
  )
}
