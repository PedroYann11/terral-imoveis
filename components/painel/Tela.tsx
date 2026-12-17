'use client'

import type { ReactNode } from 'react'
import Icone from '@/components/base/Icone'
import type { NomeIcone } from '@/components/base/Icone'

/**
 * A moldura de toda tela do painel: título, uma linha de contexto e o
 * espaço da direita para o botão principal.
 *
 * Poucas palavras, de propósito. O que for explicação de etapa ou alerta
 * vira ícone com dica, não parágrafo na tela.
 */
export default function Tela({
  titulo,
  linha,
  acoes,
  children,
  className = '',
}: {
  titulo: string
  linha?: ReactNode
  acoes?: ReactNode
  children: ReactNode
  /**
   * `estreita` para telas de formulário. Lista e painel ocupam a tela
   * inteira; campo de texto esticado em 1.600px ninguém lê nem preenche.
   */
  className?: string
}) {
  return (
    <div className={`tela ${className}`}>
      <header className="tela-topo">
        <div>
          <h1>{titulo}</h1>
          {linha && <p className="tela-linha">{linha}</p>}
        </div>
        {acoes && <div className="tela-acoes">{acoes}</div>}
      </header>
      {children}
    </div>
  )
}

/** Um bloco de conteúdo dentro da tela, com título e ação à direita. */
export function Bloco({
  titulo,
  icone,
  dica,
  acao,
  children,
  className = '',
}: {
  titulo?: string
  icone?: NomeIcone
  dica?: string
  acao?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`bloco ${className}`}>
      {(titulo || acao) && (
        <header className="bloco-topo">
          <h2>
            {icone && <Icone nome={icone} tamanho={16} />}
            {titulo}
            {dica && (
              <i className="pista" data-dica={dica} tabIndex={0} role="img" aria-label={dica}>
                <Icone nome="info" tamanho={13} />
              </i>
            )}
          </h2>
          {acao && <div className="bloco-acao">{acao}</div>}
        </header>
      )}
      <div className="bloco-corpo">{children}</div>
    </section>
  )
}

/** A faixa de números no alto de uma tela. */
export function Numeros({ children }: { children: ReactNode }) {
  return <div className="numeros">{children}</div>
}
