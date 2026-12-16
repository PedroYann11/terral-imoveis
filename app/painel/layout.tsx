import type { Metadata } from 'next'
import '../painel.css'
import BarraLateral from '@/components/painel/BarraLateral'
import FaixaDemo from '@/components/base/FaixaDemo'
import TrocarPapel from '@/components/base/TrocarPapel'

export const metadata: Metadata = {
  title: 'Painel',
}

export default function LayoutPainel({ children }: { children: React.ReactNode }) {
  return (
    <div className="painel">
      <FaixaDemo />
      <div className="painel-corpo">
        <BarraLateral />
        <main className="painel-conteudo">{children}</main>
      </div>
      <TrocarPapel />
    </div>
  )
}
