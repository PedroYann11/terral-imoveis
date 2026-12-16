'use client'

/**
 * O que as telas do painel usam. Junta as duas portas e aplica o corte de
 * permissão uma vez só: a tela recebe os dados **já cortados** e nunca
 * precisa perguntar "esse aqui é meu?".
 */

import { useMemo } from 'react'
import { useArmazem } from './armazem'
import { useSessao } from './sessao'
import { dadosVisiveis, pode as podeFazer, secoesDe } from '@/lib/acesso'
import type { Permissao, Secao } from '@/lib/acesso'
import type { Acoes } from './armazem'
import type { Dados, Membro } from '@/lib/tipos'

export type Painel = {
  /** Já cortados pelo nível de quem está olhando. */
  dados: Dados
  /** Sem corte. Só para o que é legitimamente global (nomes da equipe). */
  tudo: Dados
  membro: Membro | null
  acoes: Acoes
  pode: (permissao: Permissao) => boolean
  secoes: Secao[]
  carregado: boolean
}

export function usePainel(): Painel {
  const { dados: tudo, acoes, carregado } = useArmazem()
  const { membro, pronta } = useSessao()

  const dados = useMemo(() => dadosVisiveis(tudo, membro), [tudo, membro])

  return useMemo(
    () => ({
      dados,
      tudo,
      membro,
      acoes,
      pode: (permissao: Permissao) => podeFazer(membro, permissao),
      secoes: secoesDe(membro),
      carregado: carregado && pronta,
    }),
    [dados, tudo, membro, acoes, carregado, pronta],
  )
}

/* ------------------------------------------------------------------ *
 *  Atalhos que toda tela precisa
 * ------------------------------------------------------------------ */

/** O nome de um membro da equipe. Nunca corte isso: todo mundo vê todo mundo. */
export function nomeDoMembro(tudo: Dados, id: string): string {
  return tudo.membros.find((m) => m.id === id)?.nome ?? '—'
}

export function membroPorId(tudo: Dados, id: string): Membro | undefined {
  return tudo.membros.find((m) => m.id === id)
}
