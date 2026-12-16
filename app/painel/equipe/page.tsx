'use client'

import { useMemo, useState } from 'react'
import Tela from '@/components/painel/Tela'
import FichaMembro, { carteiraDe } from '@/components/painel/FichaMembro'
import Icone from '@/components/base/Icone'
import { usePainel } from '@/lib/dados/painel'
import { NOME_NIVEL } from '@/lib/acesso'
import { data, iniciais, plural, telefone as formatarTelefone } from '@/lib/formato'

export default function TelaEquipe() {
  const { tudo, acoes, pode } = usePainel()
  const [aberto, abrir] = useState<string | null>(null)
  const [verDesligados, definirVerDesligados] = useState(false)

  const podeGerir = pode('gerir-equipe')

  const { ativos, desligados } = useMemo(() => {
    const ordem = { dono: 0, corretor: 1, atendimento: 2 }
    const porOrdem = [...tudo.membros].sort(
      (a, b) => ordem[a.nivel] - ordem[b.nivel] || a.nome.localeCompare(b.nome),
    )
    return {
      ativos: porOrdem.filter((m) => m.ativo),
      desligados: porOrdem.filter((m) => !m.ativo),
    }
  }, [tudo.membros])

  const membroAberto = tudo.membros.find((m) => m.id === aberto) ?? null
  const lista = verDesligados ? desligados : ativos

  return (
    <Tela
      titulo="Equipe"
      linha={`${plural(ativos.length, 'pessoa na equipe', 'pessoas na equipe')} · ${ativos.filter((m) => m.nivel !== 'atendimento').length} com carteira`}
      acoes={
        podeGerir && (
          <button
            type="button"
            className="botao"
            onClick={() => {
              const novo = acoes.novoMembro({})
              abrir(novo.id)
            }}
          >
            <Icone nome="mais" tamanho={16} />
            Nova pessoa
          </button>
        )
      }
    >
      <div className="pilulas" style={{ marginBottom: 'var(--e-4)' }}>
        <button
          type="button"
          className={`pilula${verDesligados ? '' : ' ativa'}`}
          onClick={() => definirVerDesligados(false)}
        >
          Na equipe
          <b>{ativos.length}</b>
        </button>
        <button
          type="button"
          className={`pilula${verDesligados ? ' ativa' : ''}`}
          onClick={() => definirVerDesligados(true)}
        >
          Desligados
          <b>{desligados.length}</b>
        </button>
      </div>

      <section className="bloco">
        <div className="bloco-corpo justo">
          <ul className="linhas">
            {lista.map((m) => {
              const carteira = carteiraDe(tudo, m.id)
              return (
                <li key={m.id}>
                  <button type="button" className="linha" onClick={() => abrir(m.id)}>
                    <span
                      className="bolha grande linha-capa"
                      style={{ background: m.ativo ? m.cor : 'var(--linha-forte)' }}
                    >
                      {iniciais(m.nome || '??')}
                    </span>

                    <span className="linha-corpo">
                      <span className="linha-titulo">{m.nome || 'Sem nome'}</span>
                      <span className="linha-apoio">
                        {m.telefone && (
                          <span>
                            <Icone nome="whatsapp" tamanho={13} />
                            {formatarTelefone(m.telefone)}
                          </span>
                        )}
                        {m.creci && <span>{m.creci}</span>}
                        <span>desde {data(m.entrouEm)}</span>
                      </span>
                    </span>

                    <span className="linha-fim">
                      {m.nivel !== 'atendimento' && m.ativo && (
                        <span className="carga">
                          <i>
                            <b>{carteira.imoveis}</b> imóveis
                          </i>
                          <i>
                            <b>{carteira.negocios}</b> negócios
                          </i>
                          <i>
                            <b>{carteira.visitas}</b> visitas
                          </i>
                        </span>
                      )}
                      <span className={`etiqueta${m.nivel === 'dono' ? ' info' : ''}`}>
                        {NOME_NIVEL[m.nivel]}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {lista.length === 0 && (
            <p className="nota" style={{ margin: 'var(--e-5)' }}>
              Ninguém desligado até agora.
            </p>
          )}
        </div>
      </section>

      <p className="nota">
        <Icone nome="info" tamanho={13} />
        Quem sai é desligado, nunca apagado: a venda que ele fechou continua no histórico com o
        nome dele. Ao desligar, o painel pergunta quem assume a carteira.
      </p>

      <FichaMembro membro={membroAberto} aoFechar={() => abrir(null)} />
    </Tela>
  )
}
