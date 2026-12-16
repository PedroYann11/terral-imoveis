'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import Icone from './Icone'
import type { NomeIcone } from './Icone'

/**
 * Abas de dentro de uma tela. O botão principal da tela fica ao lado
 * delas, na mesma linha — não numa barra própria acima.
 */

export type Aba<T extends string> = {
  id: T
  nome: string
  icone?: NomeIcone
  /** Número à direita do nome: quantas linhas tem aquela aba. */
  conta?: number
  /** Chama atenção quando há algo a fazer ali. */
  urgente?: boolean
}

type Props<T extends string> = {
  abas: Aba<T>[]
  atual: T
  aoTrocar: (id: T) => void
  /** Vai para a direita da linha: o botão principal da tela. */
  acao?: ReactNode
}

export default function AbasTela<T extends string>({ abas, atual, aoTrocar, acao }: Props<T>) {
  return (
    <div className="abas-linha">
      <div className="abas" role="tablist">
        {abas.map((aba) => (
          <button
            key={aba.id}
            type="button"
            role="tab"
            aria-selected={aba.id === atual}
            className={`aba${aba.id === atual ? ' atual' : ''}`}
            onClick={() => aoTrocar(aba.id)}
          >
            {aba.icone && <Icone nome={aba.icone} tamanho={15} />}
            <span>{aba.nome}</span>
            {aba.conta !== undefined && (
              <b className={`aba-conta${aba.urgente && aba.conta > 0 ? ' urgente' : ''}`}>
                {aba.conta}
              </b>
            )}
          </button>
        ))}
      </div>
      {acao && <div className="abas-acao">{acao}</div>}
    </div>
  )
}

/** Guarda qual aba está aberta. Separado para a tela não encher de useState. */
export function useAba<T extends string>(inicial: T) {
  const [aba, definir] = useState<T>(inicial)
  return { aba, definir }
}
