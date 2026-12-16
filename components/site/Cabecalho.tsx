'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import Icone from '@/components/base/Icone'
import { useArmazem } from '@/lib/dados/armazem'
import { linkWhatsapp } from '@/lib/mensagens'

const MENU = [
  { href: '/imoveis?fin=venda', nome: 'Comprar' },
  { href: '/imoveis?fin=aluguel', nome: 'Alugar' },
  { href: '/imoveis', nome: 'Todos os imóveis' },
  { href: '/contato', nome: 'A corretora' },
]

/**
 * Transparente sobre o herói, sólido assim que a página rola. É o que
 * deixa a foto ocupar a tela inteira sem perder a navegação.
 */
export default function Cabecalho({ sobreposto = false }: { sobreposto?: boolean }) {
  const { dados } = useArmazem()
  const caminho = usePathname()
  const [rolou, definirRolou] = useState(false)
  const [menuAberto, abrirMenu] = useState(false)

  useEffect(() => {
    if (!sobreposto) return
    const aoRolar = () => definirRolou(window.scrollY > 24)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [sobreposto])

  useEffect(() => {
    abrirMenu(false)
  }, [caminho])

  const solido = !sobreposto || rolou || menuAberto
  const { aparencia } = dados

  return (
    <header className={`topo${solido ? ' solido' : ''}${menuAberto ? ' aberto' : ''}`}>
      <div className="topo-dentro">
        <Link href="/" className="marca">
          <span className="marca-selo">
            <Icone nome="casa" tamanho={18} />
          </span>
          <span className="marca-nome">
            <b>{aparencia.nomeFantasia}</b>
            <small>{aparencia.creci}</small>
          </span>
        </Link>

        <nav className="topo-menu">
          {MENU.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.nome}
            </Link>
          ))}
        </nav>

        <div className="topo-acoes">
          <a
            className="botao destaque"
            href={linkWhatsapp(aparencia.whatsapp, 'Olá! Vim pelo site.')}
            target="_blank"
            rel="noreferrer"
          >
            <Icone nome="whatsapp" tamanho={16} />
            <span>Falar agora</span>
          </a>
          <button
            type="button"
            className="topo-sanduiche"
            onClick={() => abrirMenu((a) => !a)}
            aria-label={menuAberto ? 'Fechar o menu' : 'Abrir o menu'}
            aria-expanded={menuAberto}
          >
            <Icone nome={menuAberto ? 'fechar' : 'menu'} tamanho={20} />
          </button>
        </div>
      </div>

      {menuAberto && (
        <nav className="topo-gaveta">
          {MENU.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.nome}
              <Icone nome="seta-direita" tamanho={16} />
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
