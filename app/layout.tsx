import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter } from 'next/font/google'
import { ProvedorDados } from '@/lib/dados/armazem'
import { ProvedorSessao } from '@/lib/dados/sessao'
import Tema from '@/components/base/Tema'

/**
 * Fraunces no título, Inter no texto.
 *
 * A serifa é a decisão de identidade: imobiliária vende confiança e
 * permanência, e uma grotesca pura deixa a página com cara de startup.
 * A Fraunces tem eixo ótico, então o título grande fica com serifa mais
 * fina e o texto pequeno mais robusto, sozinho.
 */
const titulo = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  weight: ['500', '600', '700'],
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--fonte-titulo',
})

const texto = Inter({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  variable: '--fonte-texto',
})

export const metadata: Metadata = {
  title: {
    default: 'Terral Imóveis — casas, apartamentos e terrenos no Cariri',
    template: '%s · Terral Imóveis',
  },
  description:
    'Venda e aluguel de imóveis em Juazeiro do Norte, Crato e Barbalha. Veja a ficha completa, o mapa e marque a visita.',
  // Demonstração: nada disto deve aparecer em busca.
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#1c3d54',
  width: 'device-width',
  initialScale: 1,
}

export default function LayoutRaiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`}>
      <body>
        <ProvedorDados>
          <ProvedorSessao>
            <Tema />
            {children}
          </ProvedorSessao>
        </ProvedorDados>
      </body>
    </html>
  )
}
