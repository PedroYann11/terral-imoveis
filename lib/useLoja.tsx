'use client'

import { useEffect, useSyncExternalStore } from 'react'
import {
  TEMA_PADRAO,
  carregarDoNavegador,
  instantaneo,
  instantaneoServidor,
  subscrever,
} from './store'
import type { Estado } from './tipos'

/** Estado inteiro; a referência só muda quando algo muda de verdade. */
export function useLoja(): Estado {
  return useSyncExternalStore(subscrever, instantaneo, instantaneoServidor)
}

/**
 * Padrão 2: as cores vivem em variáveis CSS, então trocar o tema é
 * escrever duas propriedades no <html>. O site inteiro acompanha.
 */
export function aplicarTema(primaria: string, destaque: string) {
  if (typeof document === 'undefined') return
  const raiz = document.documentElement
  raiz.style.setProperty('--primaria', primaria || TEMA_PADRAO.primaria)
  raiz.style.setProperty('--destaque', destaque || TEMA_PADRAO.destaque)
}

/** Montado uma vez no layout: carrega o localStorage e mantém o tema em dia. */
export function Loja() {
  const { tema } = useLoja()

  useEffect(() => {
    carregarDoNavegador()
  }, [])

  useEffect(() => {
    aplicarTema(tema?.primaria ?? TEMA_PADRAO.primaria, tema?.destaque ?? TEMA_PADRAO.destaque)
  }, [tema?.primaria, tema?.destaque])

  return null
}
