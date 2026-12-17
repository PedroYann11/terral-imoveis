'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { competenciaCurta, variacao } from '@/lib/formato'
import Icone from './Icone'

/**
 * Gráficos em SVG escrito à mão. Sem biblioteca: são três formas, e cada
 * uma cabe em 60 linhas.
 *
 * Duas regras que vieram do sistema do escritório:
 *  1. todo número do mês vem com a variação sobre o mês anterior;
 *  2. muitos nomes empilhados viram barra com contagem — um parágrafo com
 *     80 nomes não informa nada.
 */

/* ================================================================== *
 *  Número com comparativo
 * ================================================================== */

export function Numero({
  rotulo,
  valor,
  anterior,
  atual,
  /** Para quase tudo, subir é bom. Em inadimplência, é o contrário. */
  subirEBom = true,
  dica,
  rodape,
  contra = 'que o mês passado',
  href,
}: {
  rotulo: string
  /** Já formatado: "R$ 48.200", "14", "9,2%". */
  valor: string
  /** Os dois números crus, para calcular a variação. */
  atual?: number
  anterior?: number
  subirEBom?: boolean
  dica?: string
  rodape?: ReactNode
  /** Contra o que está comparando. Padrão: o mês passado. */
  contra?: string
  /**
   * Para onde o número leva. Todo número que o dono olha de manhã é uma
   * pergunta ("quem está em atraso?"), e a resposta está noutra tela —
   * então o cartão vira link, com seta e realce ao passar o mouse.
   */
  href?: string
}) {
  const comparar = atual !== undefined && anterior !== undefined
  const v = comparar ? variacao(atual, anterior) : null
  const boaNoticia = v && v.sentido !== 'igual' ? (v.sentido === 'subiu') === subirEBom : null

  const dentro = (
    <>
      <span className="numero-rotulo">
        {rotulo}
        {dica && (
          <i className="pista" data-dica={dica} tabIndex={0} role="img" aria-label={dica}>
            <Icone nome="info" tamanho={13} />
          </i>
        )}
        {href && <Icone nome="seta-direita" tamanho={14} className="numero-seta" />}
      </span>

      <strong className="numero-valor numero">{valor}</strong>

      {v && (
        <span
          className={`numero-variacao${boaNoticia === true ? ' boa' : boaNoticia === false ? ' ruim' : ''}`}
        >
          {v.sentido !== 'igual' && (
            <Icone nome={v.sentido === 'subiu' ? 'seta-cima' : 'seta-baixo'} tamanho={13} />
          )}
          {v.texto}
          <small>{contra}</small>
        </span>
      )}

      {rodape && <span className="numero-rodape">{rodape}</span>}
    </>
  )

  if (href) {
    return (
      <Link href={href} className="numero-caixa clicavel">
        {dentro}
      </Link>
    )
  }

  return <div className="numero-caixa">{dentro}</div>
}

/* ================================================================== *
 *  Colunas mês a mês
 * ================================================================== */

export type Serie = { nome: string; cor: string; valores: number[] }

export function Colunas({
  competencias,
  series,
  selecionada,
  aoSelecionar,
  formatar,
  altura = 168,
}: {
  /** AAAA-MM, da mais antiga para a mais nova. */
  competencias: string[]
  series: Serie[]
  selecionada?: string
  aoSelecionar?: (competencia: string) => void
  formatar: (valor: number) => string
  altura?: number
}) {
  const teto = Math.max(1, ...series.flatMap((s) => s.valores))

  return (
    <div className="colunas">
      <div className="colunas-legenda">
        {series.map((s) => (
          <span key={s.nome}>
            <i style={{ background: s.cor }} />
            {s.nome}
          </span>
        ))}
      </div>

      <div className="colunas-grade" style={{ height: altura }}>
        {competencias.map((competencia, i) => {
          const escolhida = competencia === selecionada
          const total = series.reduce((soma, s) => soma + (s.valores[i] ?? 0), 0)
          return (
            <button
              key={competencia}
              type="button"
              className={`coluna${escolhida ? ' escolhida' : ''}`}
              onClick={() => aoSelecionar?.(competencia)}
              disabled={!aoSelecionar}
              data-dica={`${competenciaCurta(competencia)} · ${formatar(total)}`}
            >
              <span className="coluna-barras">
                {series.map((s) => (
                  <i
                    key={s.nome}
                    style={{
                      height: `${Math.max(((s.valores[i] ?? 0) / teto) * 100, (s.valores[i] ?? 0) > 0 ? 3 : 0)}%`,
                      background: s.cor,
                    }}
                  />
                ))}
              </span>
              <span className="coluna-rotulo">{competenciaCurta(competencia)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ================================================================== *
 *  Barras com contagem
 * ================================================================== */

export function Barras({
  itens,
  formatar = (n) => String(n),
  cor = 'var(--marca)',
}: {
  itens: Array<{ rotulo: string; valor: number; cor?: string; dica?: string }>
  formatar?: (valor: number) => string
  cor?: string
}) {
  const teto = Math.max(1, ...itens.map((i) => i.valor))

  return (
    <ul className="barras">
      {itens.map((item) => (
        <li key={item.rotulo} {...(item.dica ? { 'data-dica': item.dica } : {})}>
          <span className="barra-rotulo">{item.rotulo}</span>
          <span className="barra-trilho">
            <i
              style={{
                width: `${Math.max((item.valor / teto) * 100, item.valor > 0 ? 2 : 0)}%`,
                background: item.cor ?? cor,
              }}
            />
          </span>
          <b className="barra-valor numero">{formatar(item.valor)}</b>
        </li>
      ))}
    </ul>
  )
}

/* ================================================================== *
 *  Rosca
 * ================================================================== */

export function Rosca({
  fatias,
  centroValor,
  centroRotulo,
  tamanho = 148,
  formatar = (n) => String(n),
}: {
  fatias: Array<{ rotulo: string; valor: number; cor: string }>
  centroValor: string
  centroRotulo: string
  tamanho?: number
  /** Como o número da legenda aparece. Sem isto, sai "14400" cru. */
  formatar?: (valor: number) => string
}) {
  const total = fatias.reduce((soma, f) => soma + f.valor, 0)
  const raio = 54
  const perimetro = 2 * Math.PI * raio
  let percorrido = 0

  return (
    <div className="rosca">
      <svg width={tamanho} height={tamanho} viewBox="0 0 140 140" role="img" aria-label={centroRotulo}>
        <circle cx="70" cy="70" r={raio} fill="none" stroke="var(--areia-2)" strokeWidth="18" />
        {total > 0 &&
          fatias.map((fatia) => {
            const parte = (fatia.valor / total) * perimetro
            const deslocamento = -percorrido
            percorrido += parte
            return (
              <circle
                key={fatia.rotulo}
                cx="70"
                cy="70"
                r={raio}
                fill="none"
                stroke={fatia.cor}
                strokeWidth="18"
                strokeDasharray={`${parte} ${perimetro - parte}`}
                strokeDashoffset={deslocamento}
                transform="rotate(-90 70 70)"
              >
                <title>{`${fatia.rotulo}: ${formatar(fatia.valor)}`}</title>
              </circle>
            )
          })}
        <text x="70" y="66" textAnchor="middle" className="rosca-valor">
          {centroValor}
        </text>
        <text x="70" y="84" textAnchor="middle" className="rosca-rotulo">
          {centroRotulo}
        </text>
      </svg>

      <ul className="rosca-legenda">
        {fatias.map((fatia) => (
          <li key={fatia.rotulo}>
            <i style={{ background: fatia.cor }} />
            <span>{fatia.rotulo}</span>
            <b className="numero">{formatar(fatia.valor)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** As cores de série do sistema, na ordem. */
export const CORES_SERIE = [
  'var(--marca)',
  'var(--destaque)',
  '#2e6b4f',
  '#7a4a86',
  '#8a6d3b',
  '#5a7d99',
]
