'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/imoveis', rotulo: 'Imóveis' },
  { href: '/#mapa', rotulo: 'Mapa', mobile: false },
  { href: '/#atendimento', rotulo: 'Atendimento', mobile: false },
]

export default function Cabecalho() {
  const caminho = usePathname()

  return (
    <header className="cabecalho">
      <div className="envelope">
        <Link href="/" className="marca" aria-label="Terral Imóveis, página inicial">
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <path d="M3 13 13 4l10 9" fill="none" stroke="var(--primaria)" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M6 13v9h14v-9" fill="none" stroke="var(--escura)" strokeWidth="2" />
            <rect x="11" y="16" width="4" height="6" fill="var(--destaque)" />
          </svg>
          <span>
            Terral
            <small>Imóveis no Cariri</small>
          </span>
        </Link>

        <nav className="menu" aria-label="Principal">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={link.mobile === false ? 'some-no-mobile' : undefined}
              aria-current={caminho === link.href ? 'page' : undefined}
            >
              {link.rotulo}
            </Link>
          ))}
          <Link href="/admin" className="botao pequeno contorno">
            Painel
          </Link>
        </nav>
      </div>
    </header>
  )
}
