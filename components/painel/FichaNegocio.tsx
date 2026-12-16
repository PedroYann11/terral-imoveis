'use client'

import { useEffect, useMemo, useState } from 'react'
import Folha from '@/components/base/Folha'
import Icone from '@/components/base/Icone'
import BotaoWhatsapp from './BotaoWhatsapp'
import { usePainel } from '@/lib/dados/painel'
import {
  data as formatarData,
  diferencaDias,
  hojeISO,
  percentual,
  quando,
  reais,
} from '@/lib/formato'
import { ETAPAS } from '@/lib/tipos'
import type { EtapaNegocio, Negocio } from '@/lib/tipos'

export const NOME_ETAPA: Record<EtapaNegocio, string> = {
  interesse: 'Interesse',
  visita: 'Visitou',
  proposta: 'Proposta',
  documentacao: 'Documentação',
  fechado: 'Fechado',
  perdido: 'Perdido',
}

export const EXPLICA_ETAPA: Record<EtapaNegocio, string> = {
  interesse: 'Perguntou pelo imóvel. Ainda não viu.',
  visita: 'Já foi ao imóvel com o corretor.',
  proposta: 'Tem um valor na mesa esperando resposta do proprietário.',
  documentacao: 'Proposta aceita. Agora é documento, financiamento e cartório.',
  fechado: 'Venda registrada. A comissão entra no financeiro.',
  perdido: 'Não vai acontecer. Fica no histórico com o motivo.',
}

/** As etapas que andam para a frente, sem perdido. */
const CAMINHO: EtapaNegocio[] = ['interesse', 'visita', 'proposta', 'documentacao', 'fechado']

const MOTIVOS = [
  'Comprou outro imóvel',
  'Não conseguiu financiamento',
  'Achou caro',
  'Proprietário recusou a proposta',
  'Desistiu de comprar agora',
  'Sumiu',
]

export default function FichaNegocio({
  negocio,
  aoFechar,
}: {
  negocio: Negocio | null
  aoFechar: () => void
}) {
  const { dados, tudo, acoes, pode } = usePainel()
  const [r, definir] = useState<Negocio | null>(negocio)
  const [confirmando, confirmar] = useState(false)

  useEffect(() => {
    definir(negocio)
    confirmar(false)
  }, [negocio])

  const imovel = useMemo(
    () => (r ? dados.imoveis.find((i) => i.id === r.imovelId) : undefined),
    [dados.imoveis, r],
  )

  if (!negocio || !r) return null

  const pessoa = dados.pessoas.find((p) => p.id === r.pessoaId)
  const corretor = tudo.membros.find((m) => m.id === r.corretorId)
  const mudou = JSON.stringify(r) !== JSON.stringify(negocio)
  const podeGerir = pode('gerir-negocio')
  const fechado = negocio.etapa === 'fechado'
  const perdido = negocio.etapa === 'perdido'

  /** A conta da comissão, do jeito que ela vai entrar no financeiro. */
  const base = r.valorFechado || r.valorProposta || imovel?.preco || 0
  const total = Math.round((base * r.comissaoPercentual) / 100)
  const doCorretor = Math.round((total * r.divisaoCorretorPercentual) / 100)
  const daCasa = total - doCorretor

  const campo = <C extends keyof Negocio>(chave: C, valor: Negocio[C]) =>
    definir({ ...r, [chave]: valor })

  const salvar = () => {
    acoes.salvarNegocio(r)
    aoFechar()
  }

  const mover = (etapa: EtapaNegocio) => {
    if (mudou) acoes.salvarNegocio(r)
    acoes.moverNegocio(negocio.id, etapa)
    aoFechar()
  }

  const indice = CAMINHO.indexOf(r.etapa)
  const proxima = indice >= 0 && indice < CAMINHO.length - 1 ? CAMINHO[indice + 1] : null
  const parado = diferencaDias(negocio.abertoEm, hojeISO())

  const campos = {
    imovel: imovel ? `${imovel.titulo} (${imovel.codigo})` : 'o imóvel',
    valor: reais(r.valorProposta || base),
  }

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      largura="media"
      titulo={imovel?.titulo ?? 'Imóvel fora da sua carteira'}
      linha={
        <>
          {imovel && <span className="etiqueta">{imovel.codigo}</span>}
          <span>{pessoa?.nome ?? '—'}</span>
          <span>aberto {quando(negocio.abertoEm)}</span>
          {negocio.fechadoEm && (
            <span className={`etiqueta ${fechado ? 'ok' : ''}`}>
              {fechado ? 'vendido' : 'perdido'} em {formatarData(negocio.fechadoEm)}
            </span>
          )}
        </>
      }
      acoes={
        confirmando ? (
          <>
            <button type="button" className="botao limpo" onClick={() => confirmar(false)}>
              Voltar
            </button>
            <button
              type="button"
              className="botao"
              onClick={() => {
                const comValor = { ...r, valorFechado: base, valorProposta: r.valorProposta || base }
                acoes.salvarNegocio(comValor)
                acoes.moverNegocio(negocio.id, 'fechado')
                aoFechar()
              }}
            >
              <Icone nome="certo" tamanho={15} />
              Confirmar a venda
            </button>
          </>
        ) : podeGerir ? (
          <>
            <button type="button" className="botao limpo" onClick={aoFechar}>
              Fechar
            </button>
            {mudou && (
              <button type="button" className="botao contorno" onClick={salvar}>
                Salvar
              </button>
            )}
            {proxima && proxima !== 'fechado' && (
              <button type="button" className="botao" onClick={() => mover(proxima)}>
                Avançar para {NOME_ETAPA[proxima].toLowerCase()}
                <Icone nome="seta-direita" tamanho={15} />
              </button>
            )}
            {proxima === 'fechado' && (
              <button type="button" className="botao" onClick={() => confirmar(true)}>
                <Icone nome="certo" tamanho={15} />
                Registrar a venda
              </button>
            )}
          </>
        ) : (
          <button type="button" className="botao contorno" onClick={aoFechar}>
            Fechar
          </button>
        )
      }
    >
      {/* ---------------- confirmação da venda ---------------- *
       * Toma a folha inteira de propósito: registrar venda muda imóvel,
       * funil e financeiro de uma vez. Não é um aviso no rodapé.         */}
      {confirmando ? (
        <div className="confirma">
          <h3>Registrar esta venda</h3>
          <p>
            Ao confirmar, três coisas acontecem juntas: o imóvel sai do site como{' '}
            <b>vendido</b>, o negócio vai para a coluna de fechados e a comissão de{' '}
            {reais(total)} nasce no financeiro como prevista.
          </p>
          <div className="conta">
            <div>
              <small>Valor da venda</small>
              <b>{reais(base)}</b>
            </div>
            <span aria-hidden>→</span>
            <div>
              <small>Fica com a casa</small>
              <b>{reais(daCasa)}</b>
            </div>
            <span aria-hidden>+</span>
            <div>
              <small>Vai para {corretor ? corretor.nome.split(' ')[0] : 'o corretor'}</small>
              <b>{reais(doCorretor)}</b>
            </div>
          </div>
          <p className="nota">
            Data da venda: {formatarData(hojeISO())}. A comissão costuma cair umas quatro semanas
            depois, na escritura — é no Financeiro que você dá baixa nela.
          </p>
        </div>
      ) : (
        <>
      {/* ---------------- trilho de etapas ---------------- */}
      <ol className="trilho">
        {CAMINHO.map((etapa, i) => {
          const feita = indice >= i && !perdido
          return (
            <li key={etapa} className={`trilho-passo${feita ? ' feito' : ''}${r.etapa === etapa ? ' atual' : ''}`}>
              <button
                type="button"
                disabled={!podeGerir || fechado || perdido}
                onClick={() => mover(etapa)}
                data-dica={EXPLICA_ETAPA[etapa]}
              >
                <b>{i + 1}</b>
                <span>{NOME_ETAPA[etapa]}</span>
              </button>
            </li>
          )
        })}
      </ol>

      {perdido && (
        <p className="nota alerta-nota">
          <Icone nome="alerta" tamanho={13} />
          Perdido: {negocio.motivoPerda || 'sem motivo registrado'}.
        </p>
      )}

      {!fechado && !perdido && parado > 20 && (
        <p className="nota alerta-nota">
          <Icone nome="relogio" tamanho={13} />
          Aberto há {parado} dias sem fechar.
          <BotaoWhatsapp pessoa={pessoa} mensagem="negocio-parado" campos={campos} rotulo="Retomar" />
        </p>
      )}

      <div className="grade-campos">
        <label className="campo largo">
          <span>Comprador</span>
          <select
            value={r.pessoaId}
            onChange={(e) => campo('pessoaId', e.target.value)}
            disabled={!podeGerir || fechado}
          >
            <option value="">Escolha a pessoa</option>
            {dados.pessoas
              .filter((p) => p.ativo)
              .sort((a, b) => a.nome.localeCompare(b.nome))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
          </select>
        </label>

        <label className="campo">
          <span>Corretor</span>
          <select
            value={r.corretorId}
            onChange={(e) => campo('corretorId', e.target.value)}
            disabled={!podeGerir || fechado}
          >
            <option value="">Sem corretor</option>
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
          <span>{fechado ? 'Valor da venda' : 'Proposta na mesa'}</span>
          <div className="moeda">
            <i aria-hidden>R$</i>
            <input
              type="number"
              value={fechado ? r.valorFechado : r.valorProposta}
              onChange={(e) =>
                campo(fechado ? 'valorFechado' : 'valorProposta', Number(e.target.value))
              }
              disabled={!podeGerir}
              step={1000}
            />
          </div>
        </label>

        {imovel && r.valorProposta > 0 && !fechado && (
          <p className="nota largo">
            Anunciado por {reais(imovel.preco)}. A proposta é{' '}
            {r.valorProposta >= imovel.preco
              ? 'igual ou acima do anúncio'
              : `${percentual(((imovel.preco - r.valorProposta) / imovel.preco) * 100, 0)} abaixo`}
            .
          </p>
        )}

        {pode('ver-dinheiro') && (
          <>
            <div className="separador largo">
              <span>Comissão</span>
            </div>

            <label className="campo">
              <span>Sobre a venda</span>
              <div className="moeda sufixo">
                <input
                  type="number"
                  value={r.comissaoPercentual}
                  onChange={(e) => campo('comissaoPercentual', Number(e.target.value))}
                  disabled={!podeGerir || fechado}
                  step={0.5}
                />
                <i aria-hidden>%</i>
              </div>
            </label>

            <label className="campo">
              <span>Fica com o corretor</span>
              <div className="moeda sufixo">
                <input
                  type="number"
                  value={r.divisaoCorretorPercentual}
                  onChange={(e) => campo('divisaoCorretorPercentual', Number(e.target.value))}
                  disabled={!podeGerir || fechado}
                  step={5}
                />
                <i aria-hidden>% da comissão</i>
              </div>
            </label>

            <div className="conta largo">
              <div>
                <small>Comissão total</small>
                <b>{reais(total)}</b>
              </div>
              <span aria-hidden>=</span>
              <div>
                <small>Fica com a casa</small>
                <b>{reais(daCasa)}</b>
              </div>
              <span aria-hidden>+</span>
              <div>
                <small>Vai para {corretor ? corretor.nome.split(' ')[0] : 'o corretor'}</small>
                <b>{reais(doCorretor)}</b>
              </div>
            </div>
          </>
        )}

        <label className="campo largo">
          <span>Observação</span>
          <textarea
            rows={3}
            value={r.observacao}
            onChange={(e) => campo('observacao', e.target.value)}
            disabled={!podeGerir}
            placeholder="Precisa vender o apartamento antes, só fecha em janeiro…"
          />
        </label>

        {podeGerir && !fechado && !perdido && (
          <>
            <div className="separador largo">
              <span>Se não der certo</span>
            </div>
            <div className="campo largo">
              <div className="pilulas">
                {MOTIVOS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`pilula${r.motivoPerda === m ? ' ativa' : ''}`}
                    onClick={() => campo('motivoPerda', r.motivoPerda === m ? '' : m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="largo botoes-linha">
              <button
                type="button"
                className="botao limpo pequeno perigo-texto"
                disabled={!r.motivoPerda}
                onClick={() => {
                  acoes.salvarNegocio(r)
                  acoes.moverNegocio(negocio.id, 'perdido')
                  aoFechar()
                }}
                data-dica={
                  r.motivoPerda
                    ? 'O negócio sai do funil e fica no histórico com esse motivo.'
                    : 'Escolha antes o motivo: é o que ensina onde a corretora perde.'
                }
              >
                Marcar como perdido
              </button>
            </div>
          </>
        )}

        {pessoa && podeGerir && !fechado && !perdido && (
          <div className="largo botoes-linha">
            {r.etapa === 'proposta' && (
              <BotaoWhatsapp
                pessoa={pessoa}
                mensagem="negocio-proposta"
                campos={campos}
                rotulo="Levar a proposta"
                pequeno={false}
              />
            )}
            {r.etapa === 'documentacao' && (
              <BotaoWhatsapp
                pessoa={pessoa}
                mensagem="negocio-documentos"
                campos={campos}
                rotulo="Pedir documentos"
                pequeno={false}
              />
            )}
          </div>
        )}
      </div>
        </>
      )}

    </Folha>
  )
}

export { CAMINHO, ETAPAS }
