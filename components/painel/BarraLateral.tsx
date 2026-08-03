'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ITENS = [
  { href: '/admin', rotulo: 'Resumo', icone: 'resumo' },
  { href: '/admin/imoveis', rotulo: 'Imóveis', icone: 'casa' },
  { href: '/admin/visitas', rotulo: 'Visitas', icone: 'agenda' },
  { href: '/admin/aparencia', rotulo: 'Aparência', icone: 'cor' },
]

const CAMINHOS: Record<string, string> = {
  resumo: 'M3 13h5v8H3zM10 3h5v18h-5zM17 9h5v12h-5z',
  casa: 'M3 11 12 3l9 8M6 10v11h12V10',
  agenda: 'M4 5h16v16H4zM8 3v4M16 3v4M4 10h16',
  cor: 'M12 3a9 9 0 1 0 0 18h2a3 3 0 0 0 0-6h-1a2 2 0 0 1 0-4h2a5 5 0 0 0-3-8z',
}

function Icone({ nome }: { nome: string }) {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d={CAMINHOS[nome] ?? CAMINHOS.resumo} strokeLinejoin="round" />
    </svg>
  )
}

export default function BarraLateral() {
  const caminho = usePathname()

  return (
    <nav className="barra-lateral" aria-label="Painel">
      <div className="barra-marca">
        <svg width="22" height="22" viewBox="0 0 26 26" aria-hidden="true">
          <path d="M3 13 13 4l10 9" fill="none" stroke="var(--destaque)" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M6 13v9h14v-9" fill="none" stroke="#fff" strokeWidth="2" />
        </svg>
        Terral
      </div>

      {ITENS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="barra-item"
          aria-current={caminho === item.href ? 'page' : undefined}
        >
          <Icone nome={item.icone} />
          {item.rotulo}
        </Link>
      ))}

      <Link href="/" className="barra-item">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M10 6H5v13h13v-5M14 4h6v6M20 4l-9 9" strokeLinejoin="round" />
        </svg>
        Ver site
      </Link>

      <div className="barra-rodape">Demonstração · dados no navegador</div>
    </nav>
  )
}
