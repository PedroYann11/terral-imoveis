'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import Icone from './Icone'

/**
 * Lista que cresce, recolhe.
 *
 * Nada de rolagem sem fim: mostra as primeiras e guarda o resto atrás de
 * "Ver todas as N". Vale para parcela, cliente, coluna de funil — qualquer
 * lista que um dia vai ter 90 linhas.
 */

type Props<T> = {
  itens: T[]
  /** Quantas aparecem antes de recolher. */
  quantas?: number
  desenhar: (item: T, indice: number) => ReactNode
  /** "visitas", "parcelas", "clientes" — entra em "Ver todas as 24 parcelas". */
  nome: string
  /** `false` quando o substantivo é masculino: "Ver todos os 24 imóveis". */
  feminino?: boolean
  vazio?: ReactNode
}

export default function ListaQueRecolhe<T>({
  itens,
  quantas = 8,
  desenhar,
  nome,
  feminino = true,
  vazio,
}: Props<T>) {
  const [aberta, abrir] = useState(false)
  const sobra = itens.length - quantas
  const visiveis = aberta ? itens : itens.slice(0, quantas)

  if (itens.length === 0) return <>{vazio ?? null}</>

  return (
    <>
      {visiveis.map((item, i) => desenhar(item, i))}

      {sobra > 0 && (
        <button type="button" className="ver-todas" onClick={() => abrir(!aberta)}>
          <Icone nome={aberta ? 'seta-cima' : 'seta-baixo'} tamanho={15} />
          {aberta
            ? 'Mostrar menos'
            : `Ver ${feminino ? 'todas as' : 'todos os'} ${itens.length} ${nome}`}
        </button>
      )}
    </>
  )
}
