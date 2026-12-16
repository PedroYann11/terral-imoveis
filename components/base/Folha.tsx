'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import Icone from './Icone'

/**
 * A folha: o trabalho acontece **no meio da tela**, não num painel
 * encostado na borda.
 *
 * Lição trazida do sistema do escritório: gaveta lateral encolhe o
 * formulário e obriga a rolar. No centro cabe a ficha inteira.
 */

type Props = {
  aberta: boolean
  aoFechar: () => void
  titulo: string
  /** Linha pequena abaixo do título: código do imóvel, telefone, etc. */
  linha?: ReactNode
  /** Botões do rodapé. Sem isto, a folha não tem rodapé. */
  acoes?: ReactNode
  /** `larga` para ficha de imóvel; `estreita` para confirmação. */
  largura?: 'estreita' | 'media' | 'larga'
  children: ReactNode
}

export default function Folha({
  aberta,
  aoFechar,
  titulo,
  linha,
  acoes,
  largura = 'media',
  children,
}: Props) {
  const caixa = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aberta) return

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar()
    }
    document.addEventListener('keydown', aoTeclar)

    // Trava a rolagem de trás sem deixar a página "pular" pela barra sumir.
    const largura = window.innerWidth - document.documentElement.clientWidth
    const anterior = document.body.style.cssText
    document.body.style.overflow = 'hidden'
    if (largura > 0) document.body.style.paddingRight = `${largura}px`

    // O foco vai para dentro: quem usa teclado não fica preso atrás.
    const primeiro = caixa.current?.querySelector<HTMLElement>(
      'input, select, textarea, button, [href]',
    )
    primeiro?.focus()

    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.body.style.cssText = anterior
    }
  }, [aberta, aoFechar])

  const larguras = { estreita: 440, media: 680, larga: 960 }

  return (
    <AnimatePresence>
      {aberta && (
        <motion.div
          className="folha-fundo"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) aoFechar()
          }}
        >
          <motion.div
            ref={caixa}
            className="folha"
            style={{ maxWidth: larguras[largura] }}
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <header className="folha-topo">
              <div>
                <h2>{titulo}</h2>
                {linha && <div className="folha-linha">{linha}</div>}
              </div>
              <button type="button" className="folha-fechar" onClick={aoFechar} aria-label="Fechar">
                <Icone nome="fechar" tamanho={18} />
              </button>
            </header>

            <div className="folha-corpo">{children}</div>

            {acoes && <footer className="folha-pe">{acoes}</footer>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
