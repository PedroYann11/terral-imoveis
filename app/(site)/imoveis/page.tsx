'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import CartaoImovel from '@/components/CartaoImovel'
import MapaImoveis from '@/components/MapaImoveis'
import { useLoja } from '@/lib/useLoja'
import type { Finalidade, TipoImovel } from '@/lib/tipos'

const TIPOS: { valor: TipoImovel | 'todos'; rotulo: string }[] = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'casa', rotulo: 'Casas' },
  { valor: 'apartamento', rotulo: 'Apartamentos' },
  { valor: 'terreno', rotulo: 'Terrenos' },
  { valor: 'comercial', rotulo: 'Comercial' },
  { valor: 'rural', rotulo: 'Rural' },
]

function Busca() {
  const parametros = useSearchParams()
  const inicial = parametros.get('finalidade')
  const { imoveis } = useLoja()

  const [finalidade, setFinalidade] = useState<Finalidade | 'todas'>(
    inicial === 'venda' || inicial === 'aluguel' ? inicial : 'todas',
  )
  const [tipo, setTipo] = useState<TipoImovel | 'todos'>('todos')
  const [cidade, setCidade] = useState('todas')
  const [vendoMapa, setVendoMapa] = useState(false)

  const disponiveis = useMemo(() => imoveis.filter((i) => i.ativo && i.disponivel), [imoveis])
  const cidades = useMemo(
    () => Array.from(new Set(disponiveis.map((i) => i.cidade))).sort(),
    [disponiveis],
  )

  const resultado = disponiveis.filter(
    (i) =>
      (finalidade === 'todas' || i.finalidade === finalidade) &&
      (tipo === 'todos' || i.tipo === tipo) &&
      (cidade === 'todas' || i.cidade === cidade),
  )

  const limpar = () => {
    setFinalidade('todas')
    setTipo('todos')
    setCidade('todas')
  }

  return (
    <section className="secao">
      <div className="envelope">
        <div className="cabeca-secao">
          <div>
            <span className="olho">Carteira atual</span>
            <h1 className="titulo-secao">
              {resultado.length} {resultado.length === 1 ? 'imóvel' : 'imóveis'}
            </h1>
          </div>
          <button className="botao contorno" onClick={() => setVendoMapa((v) => !v)}>
            {vendoMapa ? 'Ver em lista' : 'Ver no mapa'}
          </button>
        </div>

        <div className="filtros">
          {(['todas', 'venda', 'aluguel'] as const).map((valor) => (
            <button
              key={valor}
              className="pilula"
              aria-pressed={finalidade === valor}
              onClick={() => setFinalidade(valor)}
            >
              {valor === 'todas' ? 'Venda e aluguel' : valor}
            </button>
          ))}

          <span style={{ width: 1, height: 24, background: 'var(--linha)' }} aria-hidden="true" />

          {TIPOS.map((opcao) => (
            <button
              key={opcao.valor}
              className="pilula"
              aria-pressed={tipo === opcao.valor}
              onClick={() => setTipo(opcao.valor)}
            >
              {opcao.rotulo}
            </button>
          ))}

          <span style={{ width: 1, height: 24, background: 'var(--linha)' }} aria-hidden="true" />

          <label className="pilula" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <span>Cidade</span>
            <select
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              style={{ border: 0, background: 'transparent', font: 'inherit', cursor: 'pointer' }}
            >
              <option value="todas">todas</option>
              {cidades.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        {resultado.length === 0 ? (
          <div className="vazio">
            <strong>Nada com esses filtros</strong>
            <p>Solte um dos filtros para ver mais opções — a carteira muda toda semana.</p>
            <button className="botao contorno" style={{ marginTop: 18 }} onClick={limpar}>
              Limpar filtros
            </button>
          </div>
        ) : vendoMapa ? (
          <MapaImoveis imoveis={resultado} />
        ) : (
          <div className="grade-imoveis">
            {resultado.map((imovel) => (
              <CartaoImovel key={imovel.id} imovel={imovel} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default function PaginaImoveis() {
  return (
    <Suspense fallback={<section className="secao envelope">Carregando imóveis…</section>}>
      <Busca />
    </Suspense>
  )
}
