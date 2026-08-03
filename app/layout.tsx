import './globals.css'
import type { Metadata } from 'next'
import Aviso from '@/components/Aviso'
import { Loja } from '@/lib/useLoja'

export const metadata: Metadata = {
  title: 'Terral Imóveis — casas, apartamentos e terrenos no Cariri',
  description:
    'Imóveis à venda e para alugar em Juazeiro do Norte, Crato e Barbalha. Veja no mapa e marque a visita.',
}

export default function LayoutRaiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Se preferir rodar 100% offline, remova esta linha: as famílias de
            reserva em globals.css já seguram o layout. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Loja />
        {children}
        <Aviso />
      </body>
    </html>
  )
}
