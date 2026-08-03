'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export default function Revelar({
  children,
  atraso = 0,
  className = '',
}: {
  children: ReactNode
  atraso?: number
  className?: string
}) {
  const alvo = useRef<HTMLDivElement>(null)
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const elemento = alvo.current
    if (!elemento) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisivel(true)
      return
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true)
          observador.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [])

  return (
    <div
      ref={alvo}
      className={`revelar ${visivel ? 'visivel' : ''} ${className}`.trim()}
      style={{ transitionDelay: `${atraso}ms` }}
    >
      {children}
    </div>
  )
}
