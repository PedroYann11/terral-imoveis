'use client'

export type Fatia = { rotulo: string; valor: number; cor: string }

/**
 * Padrão 5: nada de biblioteca de gráficos.
 * Rosca = um <circle> por fatia, com stroke-dasharray/offset calculados
 * a partir da fração de cada categoria.
 */
export function Rosca({ fatias, tamanho = 190 }: { fatias: Fatia[]; tamanho?: number }) {
  const total = fatias.reduce((soma, f) => soma + f.valor, 0)
  const raio = 62
  const volta = 2 * Math.PI * raio

  if (!total) {
    return (
      <div className="vazio" style={{ padding: 28 }}>
        <strong>Sem dados ainda</strong>
        <p>Cadastre imóveis para ver a divisão por tipo.</p>
      </div>
    )
  }

  let acumulado = 0

  return (
    <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
      <svg width={tamanho} height={tamanho} viewBox="0 0 160 160" role="img" aria-label="Divisão por tipo de imóvel">
        <g transform="rotate(-90 80 80)">
          {fatias.map((fatia) => {
            const fracao = fatia.valor / total
            const traco = fracao * volta
            const circulo = (
              <circle
                key={fatia.rotulo}
                cx="80"
                cy="80"
                r={raio}
                fill="none"
                stroke={fatia.cor}
                strokeWidth="22"
                strokeDasharray={`${traco} ${volta - traco}`}
                strokeDashoffset={-acumulado}
              />
            )
            acumulado += traco
            return circulo
          })}
        </g>
        <text
          x="80"
          y="76"
          textAnchor="middle"
          style={{ fontFamily: 'var(--dado)', fontSize: 26, fill: 'var(--texto)' }}
        >
          {total}
        </text>
        <text
          x="80"
          y="94"
          textAnchor="middle"
          style={{ fontFamily: 'var(--dado)', fontSize: 9, letterSpacing: '0.14em', fill: 'var(--texto-suave)' }}
        >
          IMÓVEIS
        </text>
      </svg>

      <div className="legenda" style={{ flex: 1, minWidth: 160 }}>
        {fatias.map((fatia) => (
          <div key={fatia.rotulo}>
            <i style={{ background: fatia.cor }} />
            {fatia.rotulo}
            <b>{fatia.valor}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Linha com área preenchida por gradiente — <path> com pontos proporcionais. */
export function LinhaArea({
  pontos,
  rotulos,
  altura = 190,
}: {
  pontos: number[]
  rotulos: string[]
  altura?: number
}) {
  const largura = 560
  const margem = { topo: 16, base: 30, lado: 12 }
  const maximo = Math.max(1, ...pontos)
  const passo = pontos.length > 1 ? (largura - margem.lado * 2) / (pontos.length - 1) : 0

  const coordenadas = pontos.map((valor, i) => {
    const x = margem.lado + i * passo
    const y =
      altura - margem.base - (valor / maximo) * (altura - margem.topo - margem.base)
    return [x, y] as [number, number]
  })

  const linha = coordenadas.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = `${linha} L${(margem.lado + (pontos.length - 1) * passo).toFixed(1)} ${altura - margem.base} L${margem.lado} ${altura - margem.base} Z`

  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      style={{ width: '100%', height: 'auto' }}
      role="img"
      aria-label="Visitas marcadas por semana"
    >
      <defs>
        <linearGradient id="areaVisitas" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primaria)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--primaria)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <line
        x1={margem.lado}
        y1={altura - margem.base}
        x2={largura - margem.lado}
        y2={altura - margem.base}
        stroke="var(--linha)"
      />

      <path d={area} fill="url(#areaVisitas)" />
      <path d={linha} fill="none" stroke="var(--primaria)" strokeWidth="2.5" strokeLinejoin="round" />

      {coordenadas.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="var(--superficie)" stroke="var(--primaria)" strokeWidth="2.5" />
          <text
            x={x}
            y={y - 12}
            textAnchor="middle"
            style={{ fontFamily: 'var(--dado)', fontSize: 11, fill: 'var(--texto-suave)' }}
          >
            {pontos[i]}
          </text>
          <text
            x={x}
            y={altura - 10}
            textAnchor="middle"
            style={{ fontFamily: 'var(--dado)', fontSize: 10, fill: 'var(--texto-suave)' }}
          >
            {rotulos[i]}
          </text>
        </g>
      ))}
    </svg>
  )
}
