'use client'

import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type Props = { fator?: number; className?: string; children: ReactNode }

/** Padrão 1: parallax de JS simples, desligado para quem pede menos movimento. */
export default function Parallax({ fator = 0.12, className, children }: Props) {
  const alvo = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const elemento = alvo.current
    if (!elemento) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let pedido = 0
    const mover = () => {
      pedido = 0
      const topo = elemento.getBoundingClientRect().top
      const deslocamento = Math.max(-60, Math.min(60, -topo * fator))
      elemento.style.transform = `translate3d(0, ${deslocamento.toFixed(1)}px, 0)`
    }
    const aoRolar = () => {
      if (pedido) return
      pedido = window.requestAnimationFrame(mover)
    }

    mover()
    window.addEventListener('scroll', aoRolar, { passive: true })
    window.addEventListener('resize', aoRolar)
    return () => {
      window.removeEventListener('scroll', aoRolar)
      window.removeEventListener('resize', aoRolar)
      if (pedido) window.cancelAnimationFrame(pedido)
    }
  }, [fator])

  return (
    <div ref={alvo} className={className} style={{ willChange: 'transform' }}>
      {children}
    </div>
  )
}
