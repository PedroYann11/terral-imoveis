import type { ReactNode } from 'react'
import Icone from './Icone'
import type { NomeIcone } from './Icone'

/**
 * O que aparece quando a lista está vazia. Diz o que falta e o que fazer —
 * nunca só "nenhum resultado".
 */
export default function Vazio({
  icone = 'busca',
  titulo,
  linha,
  acao,
}: {
  icone?: NomeIcone
  titulo: string
  linha?: string
  acao?: ReactNode
}) {
  return (
    <div className="vazio">
      <span className="vazio-icone">
        <Icone nome={icone} tamanho={22} />
      </span>
      <b>{titulo}</b>
      {linha && <p>{linha}</p>}
      {acao}
    </div>
  )
}
