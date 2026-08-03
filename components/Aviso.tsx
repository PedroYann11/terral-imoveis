'use client'

import { useEffect, useState } from 'react'

let publicar: ((texto: string) => void) | null = null

/** Chame de qualquer componente cliente: avisar('Visita marcada.') */
export function avisar(texto: string) {
  publicar?.(texto)
}

export default function Aviso() {
  const [texto, setTexto] = useState('')

  useEffect(() => {
    publicar = setTexto
    return () => {
      publicar = null
    }
  }, [])

  useEffect(() => {
    if (!texto) return
    const relogio = window.setTimeout(() => setTexto(''), 3600)
    return () => window.clearTimeout(relogio)
  }, [texto])

  if (!texto) return null
  return (
    <div className="aviso" role="status" aria-live="polite">
      {texto}
    </div>
  )
}
