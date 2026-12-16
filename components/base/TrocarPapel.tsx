'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { EXPLICA_NIVEL, NOME_NIVEL } from '@/lib/acesso'
import { useSessao } from '@/lib/dados/sessao'
import { useArmazem } from '@/lib/dados/armazem'
import { iniciais, primeiroNome } from '@/lib/formato'
import Icone from './Icone'

/**
 * A pílula flutuante da demonstração.
 *
 * Em vez de tela de login, você troca de pessoa aqui e o painel inteiro
 * muda — menu, listas e valores. É o jeito mais rápido de ver a diferença
 * entre dono, corretor e atendimento sem decorar senha nenhuma.
 *
 * Com o Supabase, isto sai e entra a tela de login de verdade.
 */
export default function TrocarPapel() {
  const { membro, entrar, disponiveis } = useSessao()
  const { acoes } = useArmazem()
  const [aberta, abrir] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  const caminho = usePathname()
  const noPainel = caminho?.startsWith('/painel')

  useEffect(() => {
    if (!aberta) return
    const fora = (e: MouseEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) abrir(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && abrir(false)
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', fora)
      document.removeEventListener('keydown', esc)
    }
  }, [aberta])

  return (
    <div className="demo-pilula" ref={caixa}>
      <AnimatePresence>
        {aberta && (
          <motion.div
            className="demo-menu"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <p className="demo-titulo">Entrar como</p>

            {disponiveis.map((pessoa) => (
              <button
                key={pessoa.id}
                type="button"
                className={`demo-opcao${pessoa.id === membro?.id ? ' atual' : ''}`}
                onClick={() => {
                  entrar(pessoa.id)
                  abrir(false)
                }}
              >
                <span className="demo-bolha" style={{ background: pessoa.cor }}>
                  {iniciais(pessoa.nome)}
                </span>
                <span className="demo-texto">
                  <b>{pessoa.nome}</b>
                  <small>{EXPLICA_NIVEL[pessoa.nivel]}</small>
                </span>
                {pessoa.id === membro?.id && <Icone nome="certo" tamanho={16} />}
              </button>
            ))}

            <div className="demo-rodape">
              <Link href={noPainel ? '/' : '/painel'} className="demo-link" onClick={() => abrir(false)}>
                <Icone nome={noPainel ? 'casa' : 'painel'} tamanho={15} />
                {noPainel ? 'Ver o site público' : 'Abrir o painel'}
              </Link>
              <button
                type="button"
                className="demo-link"
                onClick={() => {
                  acoes.restaurarDemonstracao()
                  abrir(false)
                }}
              >
                <Icone nome="seta-esquerda" tamanho={15} />
                Voltar os dados ao início
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        className="demo-botao"
        onClick={() => abrir(!aberta)}
        aria-expanded={aberta}
      >
        <span className="demo-marca">DEMO</span>
        <span className="demo-divisor" />
        {membro ? (
          <>
            <span className="demo-bolha pequena" style={{ background: membro.cor }}>
              {iniciais(membro.nome)}
            </span>
            <span className="demo-quem">
              {primeiroNome(membro.nome)}
              <small>{NOME_NIVEL[membro.nivel]}</small>
            </span>
          </>
        ) : (
          <span className="demo-quem">Visitante</span>
        )}
        <Icone nome={aberta ? 'seta-baixo' : 'seta-cima'} tamanho={14} />
      </button>
    </div>
  )
}
