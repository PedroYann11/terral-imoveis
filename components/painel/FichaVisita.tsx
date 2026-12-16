'use client'

import { useEffect, useMemo, useState } from 'react'
import Folha from '@/components/base/Folha'
import Icone from '@/components/base/Icone'
import { usePainel } from '@/lib/dados/painel'
import { diaFechado, podeMarcar, proximosDiasComVaga, vagasDoDia } from '@/lib/agenda'
import { data as formatarData, diaDaSemana, hojeISO, reais, telefone as formatarTelefone } from '@/lib/formato'
import type { Visita } from '@/lib/tipos'

type Rascunho = {
  imovelId: string
  pessoaId: string
  corretorId: string
  data: string
  hora: string
  canal: Visita['canal']
  observacao: string
  status: Visita['status']
}

const CANAIS: Array<{ id: Visita['canal']; nome: string }> = [
  { id: 'whatsapp', nome: 'WhatsApp' },
  { id: 'telefone', nome: 'Telefone' },
  { id: 'site', nome: 'Pelo site' },
  { id: 'balcao', nome: 'No balcão' },
]

/**
 * Marca e edita visita.
 *
 * As horas não são uma lista fixa: saem de `lib/agenda.ts`, do horário de
 * funcionamento que o dono edita em Aparência. A mesma função que desenha
 * os botões recusa a gravação — a tela não decide sozinha.
 */
export default function FichaVisita({
  visita,
  aberta,
  imovelSugerido,
  pessoaSugerida,
  aoFechar,
}: {
  /** Nula para marcar uma nova. */
  visita: Visita | null
  aberta: boolean
  imovelSugerido?: string
  pessoaSugerida?: string
  aoFechar: () => void
}) {
  const { dados, tudo, acoes, membro } = usePainel()

  const vazio = useMemo<Rascunho>(
    () => ({
      imovelId: imovelSugerido ?? '',
      pessoaId: pessoaSugerida ?? '',
      corretorId: membro?.nivel === 'corretor' ? membro.id : '',
      data: '',
      hora: '',
      canal: 'whatsapp',
      observacao: '',
      status: 'marcada',
    }),
    [imovelSugerido, pessoaSugerida, membro],
  )

  const [r, definir] = useState<Rascunho>(vazio)
  const [novaPessoa, abrirNovaPessoa] = useState(false)
  const [nome, definirNome] = useState('')
  const [fone, definirFone] = useState('')

  useEffect(() => {
    if (!aberta) return
    definir(visita ? { ...visita } : vazio)
    abrirNovaPessoa(false)
    definirNome('')
    definirFone('')
  }, [aberta, visita, vazio])

  const campo = <C extends keyof Rascunho>(chave: C, valor: Rascunho[C]) =>
    definir((atual) => ({ ...atual, [chave]: valor }))

  const dias = useMemo(() => proximosDiasComVaga(dados, 21), [dados])

  const vagas = useMemo(
    () => (r.data ? vagasDoDia(dados, r.data, r.corretorId, visita?.id) : []),
    [dados, r.data, r.corretorId, visita?.id],
  )

  const fechado = r.data ? diaFechado(dados, r.data) : null

  const imoveis = useMemo(
    () =>
      dados.imoveis
        .filter((i) => i.ativo && (i.situacao === 'disponivel' || i.id === r.imovelId))
        .sort((a, b) => a.titulo.localeCompare(b.titulo)),
    [dados.imoveis, r.imovelId],
  )

  const pessoas = useMemo(
    () => dados.pessoas.filter((p) => p.ativo).sort((a, b) => a.nome.localeCompare(b.nome)),
    [dados.pessoas],
  )

  const imovel = dados.imoveis.find((i) => i.id === r.imovelId)

  const nomeOk = nome.trim().length >= 3
  const pessoaOk = novaPessoa ? nomeOk : r.pessoaId !== ''
  const impedimento =
    !r.imovelId
      ? 'Escolha o imóvel.'
      : !pessoaOk
        ? novaPessoa
          ? 'Escreva o nome de quem vai visitar.'
          : 'Escolha quem vai visitar.'
        : !r.data || !r.hora
          ? 'Escolha o dia e a hora.'
          : podeMarcar(dados, r.data, r.hora, r.corretorId, visita?.id)

  const gravar = () => {
    if (impedimento) return

    let pessoaId = r.pessoaId
    if (novaPessoa) {
      const criada = acoes.novaPessoa({
        nome: nome.trim(),
        telefone: fone.trim(),
        papeis: ['interessado'],
        corretorId: r.corretorId,
        origem: r.canal === 'site' ? 'site' : r.canal === 'balcao' ? 'balcao' : 'whatsapp',
      })
      pessoaId = criada.id
    }

    if (visita) {
      acoes.salvarVisita({ ...visita, ...r, pessoaId })
    } else {
      acoes.marcarVisita({ ...r, pessoaId })
    }
    aoFechar()
  }

  return (
    <Folha
      aberta={aberta}
      aoFechar={aoFechar}
      largura="media"
      titulo={visita ? 'Visita marcada' : 'Marcar visita'}
      linha={
        visita ? (
          <>
            <span className="etiqueta">{formatarData(visita.data)}</span>
            <span>às {visita.hora}</span>
          </>
        ) : (
          'Os horários saem do expediente da corretora, em Aparência.'
        )
      }
      acoes={
        <>
          <button type="button" className="botao limpo" onClick={aoFechar}>
            Cancelar
          </button>
          <button
            type="button"
            className="botao"
            onClick={gravar}
            disabled={Boolean(impedimento)}
            data-dica={impedimento || undefined}
          >
            {visita ? 'Salvar' : 'Marcar'}
          </button>
        </>
      }
    >
      <div className="grade-campos">
        <label className="campo largo">
          <span>Imóvel</span>
          <select value={r.imovelId} onChange={(e) => campo('imovelId', e.target.value)}>
            <option value="">Escolha o imóvel</option>
            {imoveis.map((i) => (
              <option key={i.id} value={i.id}>
                {i.codigo} · {i.titulo} — {reais(i.preco)}
              </option>
            ))}
          </select>
        </label>

        {imovel && (
          <p className="nota largo">
            <Icone nome="mapa" tamanho={13} /> {imovel.endereco || imovel.bairro}, {imovel.cidade}
          </p>
        )}

        {novaPessoa ? (
          <>
            <label className="campo">
              <span>Nome de quem vai visitar</span>
              <input
                value={nome}
                onChange={(e) => definirNome(e.target.value)}
                placeholder="Como atende no telefone"
                autoFocus
              />
            </label>
            <label className="campo">
              <span>WhatsApp</span>
              <input
                value={fone}
                onChange={(e) => definirFone(e.target.value)}
                placeholder="88 9 0000-0000"
                inputMode="tel"
              />
            </label>
            <p className="nota largo">
              Entra como interessado na tela de Pessoas.{' '}
              <button type="button" className="botao limpo pequeno" onClick={() => abrirNovaPessoa(false)}>
                Escolher alguém já cadastrado
              </button>
            </p>
          </>
        ) : (
          <>
            <label className="campo largo">
              <span>Quem vai visitar</span>
              <select value={r.pessoaId} onChange={(e) => campo('pessoaId', e.target.value)}>
                <option value="">Escolha a pessoa</option>
                {pessoas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                    {p.telefone ? ` · ${formatarTelefone(p.telefone)}` : ''}
                  </option>
                ))}
              </select>
            </label>
            <p className="nota largo">
              Não está na lista?{' '}
              <button type="button" className="botao limpo pequeno" onClick={() => abrirNovaPessoa(true)}>
                Cadastrar agora
              </button>
            </p>
          </>
        )}

        <label className="campo">
          <span>Corretor que recebe</span>
          <select
            value={r.corretorId}
            onChange={(e) => campo('corretorId', e.target.value)}
            disabled={membro?.nivel === 'corretor'}
          >
            <option value="">Quem estiver livre</option>
            {tudo.membros
              .filter((m) => m.ativo && m.nivel !== 'atendimento')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
          </select>
        </label>

        <label className="campo">
          <span>Como pediu</span>
          <select value={r.canal} onChange={(e) => campo('canal', e.target.value as Visita['canal'])}>
            {CANAIS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>

        <div className="separador largo">
          <span>Dia e hora</span>
        </div>

        <div className="campo largo">
          <span>Dia</span>
          <div className="dias">
            {dias.map((dia) => (
              <button
                key={dia}
                type="button"
                className={`dia${r.data === dia ? ' ativo' : ''}`}
                onClick={(e) => {
                  const bloco = e.currentTarget.closest('.campo')
                  campo('data', dia)
                  campo('hora', '')
                  // As horas nascem logo abaixo: traz elas para a vista,
                  // senão quem está no celular acha que nada aconteceu.
                  window.requestAnimationFrame(() =>
                    bloco?.nextElementSibling?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                    }),
                  )
                }}
              >
                <b>{formatarData(dia).slice(0, 5)}</b>
                <small>{dia === hojeISO() ? 'hoje' : diaDaSemana(dia).slice(0, 3)}</small>
              </button>
            ))}
          </div>
        </div>

        {r.data && (
          <div className="campo largo">
            <span>Hora</span>
            {fechado ? (
              <p className="nota">{fechado}</p>
            ) : (
              <div className="vagas">
                {vagas.map((v) => (
                  <button
                    key={v.hora}
                    type="button"
                    className={`vaga${r.hora === v.hora ? ' ativa' : ''}${v.livre ? '' : ' ocupada'}`}
                    disabled={!v.livre}
                    onClick={() => campo('hora', v.hora)}
                    data-dica={v.motivo}
                  >
                    {v.hora}
                  </button>
                ))}
                {vagas.length === 0 && <p className="nota">Nenhum horário nesse dia.</p>}
              </div>
            )}
          </div>
        )}

        <label className="campo largo">
          <span>Observação</span>
          <textarea
            rows={2}
            value={r.observacao}
            onChange={(e) => campo('observacao', e.target.value)}
            placeholder="Vem de carro, prefere de manhã, quer ver dois no mesmo dia…"
          />
        </label>
      </div>

      {impedimento && (
        <p className="nota alerta-nota">
          <Icone nome="alerta" tamanho={13} /> {impedimento}
        </p>
      )}
    </Folha>
  )
}
