'use client'

import { useEffect } from 'react'
import { useArmazem } from '@/lib/dados/armazem'

/**
 * Escreve as duas cores da marca na raiz do documento.
 *
 * É o que faz o painel de Aparência mudar o site inteiro na hora: todas as
 * outras cores do sistema nascem destas duas por `color-mix`, então basta
 * trocar duas variáveis.
 */
export default function Tema() {
  const { dados } = useArmazem()
  const { marca, destaque } = dados.aparencia.cores

  useEffect(() => {
    const raiz = document.documentElement.style
    raiz.setProperty('--marca', marca)
    raiz.setProperty('--destaque', destaque)
  }, [marca, destaque])

  return null
}
