/**
 * Padrão 1 adaptado ao ramo: no lugar da garrafa que enchia, uma casa que
 * se levanta. Cada camada é uma etapa real da obra — terreno, laje, alvenaria,
 * cobertura, esquadrias, cotas — e ela se desmonta na mesma ordem, num ciclo
 * de 14 s. Traço de prancheta, porque é assim que um imóvel começa.
 */
export default function PlantaViva() {
  return (
    <svg
      className="planta-viva"
      viewBox="0 0 800 700"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Desenho técnico de uma casa sendo construída camada por camada"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="halo" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="var(--primaria)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--escura)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vidro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--destaque)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--destaque)" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <rect width="800" height="700" fill="url(#halo)" />

      {/* malha de prancheta */}
      <g className="malha">
        {Array.from({ length: 17 }, (_, i) => (
          <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="700" />
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 50} x2="800" y2={i * 50} />
        ))}
      </g>

      {/* 1 — terreno */}
      <g className="camada">
        <line x1="60" y1="570" x2="740" y2="570" className="traco" strokeLinecap="round" />
        <g className="traco-fino">
          <line x1="80" y1="578" x2="66" y2="592" />
          <line x1="140" y1="578" x2="126" y2="592" />
          <line x1="200" y1="578" x2="186" y2="592" />
          <line x1="260" y1="578" x2="246" y2="592" />
          <line x1="320" y1="578" x2="306" y2="592" />
          <line x1="380" y1="578" x2="366" y2="592" />
          <line x1="440" y1="578" x2="426" y2="592" />
          <line x1="500" y1="578" x2="486" y2="592" />
          <line x1="560" y1="578" x2="546" y2="592" />
          <line x1="620" y1="578" x2="606" y2="592" />
          <line x1="680" y1="578" x2="666" y2="592" />
          <line x1="740" y1="578" x2="726" y2="592" />
        </g>
      </g>

      {/* 2 — laje */}
      <g className="camada">
        <rect x="170" y="530" width="460" height="40" className="massa" />
        <rect x="170" y="530" width="460" height="40" className="traco" />
      </g>

      {/* 3 — alvenaria */}
      <g className="camada">
        <rect x="200" y="330" width="400" height="200" className="massa" />
        <rect x="200" y="330" width="400" height="200" className="traco" />
        <line x1="400" y1="330" x2="400" y2="530" className="traco-fino" />
      </g>

      {/* 4 — cobertura */}
      <g className="camada">
        <path d="M168 336 L400 186 L632 336" className="traco" strokeLinejoin="round" />
        <path d="M200 330 L400 200 L600 330 Z" className="massa" />
        <line x1="400" y1="200" x2="400" y2="330" className="traco-fino" />
      </g>

      {/* 5 — esquadrias */}
      <g className="camada">
        <rect x="240" y="380" width="104" height="80" className="traco" />
        <rect x="456" y="380" width="104" height="80" className="traco" />
        <line x1="292" y1="380" x2="292" y2="460" className="traco-fino" />
        <line x1="508" y1="380" x2="508" y2="460" className="traco-fino" />
        <rect x="364" y="424" width="72" height="106" className="traco" />
        <circle cx="422" cy="480" r="5" className="sol" />
      </g>

      {/* 6 — a luz que acende quando a casa fica pronta */}
      <g className="camada">
        <g className="brilho">
          <rect x="240" y="380" width="104" height="80" fill="url(#vidro)" />
          <rect x="456" y="380" width="104" height="80" fill="url(#vidro)" />
          <rect x="364" y="424" width="72" height="106" fill="url(#vidro)" opacity="0.45" />
        </g>
      </g>

      {/* 7 — varanda e vegetação */}
      <g className="camada">
        <line x1="120" y1="530" x2="170" y2="530" className="traco-fino" />
        <path d="M636 530 L700 530" className="traco-fino" />
        <line x1="672" y1="530" x2="672" y2="470" className="traco-fino" />
        <ellipse cx="672" cy="456" rx="34" ry="22" className="traco-fino" />
        <line x1="126" y1="530" x2="126" y2="486" className="traco-fino" />
        <ellipse cx="126" cy="472" rx="28" ry="18" className="traco-fino" />
      </g>

      {/* 8 — cotas do projeto */}
      <g className="camada">
        <line x1="170" y1="628" x2="630" y2="628" className="traco-fino" />
        <line x1="170" y1="618" x2="170" y2="638" className="traco-fino" />
        <line x1="630" y1="618" x2="630" y2="638" className="traco-fino" />
        <text x="400" y="620" textAnchor="middle" className="cota">
          12,40 m
        </text>
        <line x1="122" y1="330" x2="122" y2="530" className="traco-fino" />
        <line x1="112" y1="330" x2="132" y2="330" className="traco-fino" />
        <line x1="112" y1="530" x2="132" y2="530" className="traco-fino" />
        <text
          x="104"
          y="436"
          textAnchor="middle"
          className="cota"
          transform="rotate(-90 104 436)"
        >
          3,10 m
        </text>
        <text x="660" y="200" className="cota" fontSize="13">
          CAR-104
        </text>
      </g>
    </svg>
  )
}
