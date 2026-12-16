import Link from 'next/link'

// Provisório: o site público entra depois do painel.
export default function Provisorio() {
  return (
    <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', gap: 16 }}>
      <h1>Terral Imóveis</h1>
      <Link href="/painel" className="botao">Abrir o painel</Link>
    </main>
  )
}
