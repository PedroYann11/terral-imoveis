import BarraLateral from '@/components/painel/BarraLateral'

export const metadata = {
  title: 'Painel · Terral Imóveis',
}

export default function LayoutPainel({ children }: { children: React.ReactNode }) {
  return (
    <div className="painel">
      <BarraLateral />
      <div className="painel-conteudo">{children}</div>
    </div>
  )
}
