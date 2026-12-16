'use client'

/**
 * A PORTA DO LOGIN. A outra metade do par com `armazem.tsx`.
 *
 * Na demonstração não existe senha: você escolhe quem você é na pílula do
 * rodapé e a tela inteira muda. É de propósito — o Pedro precisa entrar
 * como dono, como corretor e como atendimento em três cliques, sem
 * decorar login nenhum.
 *
 * Com o Supabase, `entrar()` vira `signInWithPassword` e `membro` sai do
 * `auth.getUser()`. Nenhuma tela muda.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { MEMBROS } from './exemplos'
import type { Membro } from '@/lib/tipos'

const CHAVE = 'terral:quem'

type Sessao = {
  membro: Membro | null
  /** Falso até o navegador dizer quem estava logado. Evita piscar a tela. */
  pronta: boolean
  entrar: (membroId: string) => void
  sair: () => void
  /** Quem dá para escolher na demonstração. */
  disponiveis: Membro[]
}

const Contexto = createContext<Sessao | null>(null)

export function ProvedorSessao({ children }: { children: ReactNode }) {
  // Entra como dono por padrão: a primeira tela que o Pedro abre é a cheia.
  const [membroId, definirId] = useState<string>(MEMBROS[0].id)
  const [pronta, marcarPronta] = useState(false)

  useEffect(() => {
    try {
      const salvo = window.localStorage.getItem(CHAVE)
      if (salvo && MEMBROS.some((m) => m.id === salvo)) definirId(salvo)
    } catch {
      /* ignora */
    }
    marcarPronta(true)
  }, [])

  const entrar = useCallback((id: string) => {
    definirId(id)
    try {
      window.localStorage.setItem(CHAVE, id)
    } catch {
      /* ignora */
    }
  }, [])

  const sair = useCallback(() => {
    definirId('')
    try {
      window.localStorage.removeItem(CHAVE)
    } catch {
      /* ignora */
    }
  }, [])

  const valor = useMemo<Sessao>(
    () => ({
      membro: MEMBROS.find((m) => m.id === membroId) ?? null,
      pronta,
      entrar,
      sair,
      disponiveis: MEMBROS.filter((m) => m.ativo),
    }),
    [membroId, pronta, entrar, sair],
  )

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useSessao(): Sessao {
  const sessao = useContext(Contexto)
  if (!sessao) throw new Error('useSessao precisa estar dentro de <ProvedorSessao>')
  return sessao
}
