/**
 * Fotos de demonstração geradas em SVG, aqui mesmo, como data-URI.
 * Motivo: nada de hotlink em CDN de terceiros — o portfólio precisa abrir
 * offline e nunca depender de link que expira. Uploads reais do painel
 * viram data-URI de JPEG (ver lib/imagem.ts) e convivem com estes.
 */

export type Cena = 'fachada' | 'sala' | 'quarto' | 'cozinha' | 'quintal' | 'terreno' | 'planta'

const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`

const moldura = (matiz: number, conteudo: string) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${matiz} 34% 88%)"/>
      <stop offset="1" stop-color="hsl(${matiz + 18} 30% 78%)"/>
    </linearGradient>
    <linearGradient id="luz" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${matiz} 20% 97%)"/>
      <stop offset="1" stop-color="hsl(${matiz + 10} 22% 86%)"/>
    </linearGradient>
  </defs>
  ${conteudo}
</svg>`

const CENAS: Record<Cena, (m: number) => string> = {
  fachada: (m) => `
    <rect width="800" height="600" fill="url(#ceu)"/>
    <circle cx="655" cy="118" r="52" fill="hsl(42 78% 72%)" opacity=".75"/>
    <rect y="430" width="800" height="170" fill="hsl(${m + 40} 22% 62%)"/>
    <rect x="118" y="238" width="418" height="212" fill="hsl(${m} 16% 95%)"/>
    <path d="M96 242 327 118 558 242Z" fill="hsl(${m + 200} 26% 32%)"/>
    <rect x="150" y="286" width="94" height="80" fill="hsl(${m + 190} 34% 46%)"/>
    <rect x="286" y="286" width="94" height="80" fill="hsl(${m + 190} 34% 46%)"/>
    <rect x="420" y="300" width="74" height="150" fill="hsl(${m + 210} 30% 28%)"/>
    <rect x="118" y="228" width="418" height="16" fill="hsl(${m} 14% 88%)"/>
    <rect x="560" y="366" width="180" height="84" fill="hsl(${m} 14% 90%)"/>
    <path d="M548 372 650 318 752 372Z" fill="hsl(${m + 200} 26% 38%)"/>
    <circle cx="626" cy="418" r="42" fill="hsl(128 30% 42%)" opacity=".9"/>
    <rect x="620" y="416" width="12" height="46" fill="hsl(28 30% 32%)"/>
    <rect y="500" width="800" height="10" fill="hsl(${m + 40} 18% 52%)" opacity=".5"/>`,
  sala: (m) => `
    <rect width="800" height="600" fill="url(#luz)"/>
    <rect y="452" width="800" height="148" fill="hsl(28 32% 68%)"/>
    <rect x="90" y="120" width="220" height="270" fill="hsl(${m + 190} 30% 74%)"/>
    <rect x="104" y="134" width="192" height="242" fill="hsl(${m + 190} 42% 84%)"/>
    <rect x="370" y="330" width="330" height="98" rx="14" fill="hsl(${m + 200} 22% 40%)"/>
    <rect x="386" y="292" width="132" height="52" rx="12" fill="hsl(${m + 200} 22% 48%)"/>
    <rect x="540" y="292" width="132" height="52" rx="12" fill="hsl(${m + 200} 22% 48%)"/>
    <rect x="392" y="428" width="20" height="30" fill="hsl(28 30% 30%)"/>
    <rect x="660" y="428" width="20" height="30" fill="hsl(28 30% 30%)"/>
    <ellipse cx="530" cy="500" rx="250" ry="46" fill="hsl(42 46% 62%)" opacity=".55"/>
    <rect x="150" y="410" width="120" height="14" rx="7" fill="hsl(28 30% 34%)"/>
    <rect x="196" y="424" width="28" height="42" fill="hsl(28 30% 34%)"/>
    <path d="M170 410 210 340 250 410Z" fill="hsl(42 60% 78%)"/>`,
  quarto: (m) => `
    <rect width="800" height="600" fill="url(#luz)"/>
    <rect y="470" width="800" height="130" fill="hsl(28 30% 64%)"/>
    <rect x="180" y="150" width="440" height="180" rx="10" fill="hsl(${m + 200} 24% 46%)"/>
    <rect x="150" y="330" width="500" height="130" rx="12" fill="hsl(${m} 18% 94%)"/>
    <rect x="150" y="330" width="500" height="34" rx="12" fill="hsl(${m + 20} 26% 84%)"/>
    <rect x="212" y="286" width="150" height="52" rx="14" fill="hsl(${m} 12% 98%)"/>
    <rect x="430" y="286" width="150" height="52" rx="14" fill="hsl(${m} 12% 98%)"/>
    <rect x="86" y="380" width="70" height="80" fill="hsl(28 28% 40%)"/>
    <circle cx="121" cy="352" r="26" fill="hsl(42 66% 74%)"/>
    <rect x="646" y="380" width="70" height="80" fill="hsl(28 28% 40%)"/>`,
  cozinha: (m) => `
    <rect width="800" height="600" fill="url(#luz)"/>
    <rect y="470" width="800" height="130" fill="hsl(${m + 30} 14% 74%)"/>
    <rect x="60" y="120" width="300" height="130" fill="hsl(${m + 200} 22% 42%)"/>
    <rect x="440" y="120" width="300" height="130" fill="hsl(${m + 200} 22% 42%)"/>
    <rect x="60" y="330" width="680" height="26" fill="hsl(${m} 10% 92%)"/>
    <rect x="60" y="356" width="680" height="120" fill="hsl(${m + 200} 20% 34%)"/>
    <rect x="360" y="252" width="120" height="60" fill="hsl(${m} 8% 86%)"/>
    <circle cx="204" cy="120" r="0" fill="none"/>
    <rect x="200" y="60" width="10" height="60" fill="hsl(${m + 200} 20% 34%)"/>
    <circle cx="205" cy="140" r="26" fill="hsl(42 70% 76%)"/>
    <rect x="580" y="60" width="10" height="60" fill="hsl(${m + 200} 20% 34%)"/>
    <circle cx="585" cy="140" r="26" fill="hsl(42 70% 76%)"/>
    <rect x="120" y="392" width="180" height="8" rx="4" fill="hsl(${m} 10% 78%)"/>
    <rect x="500" y="392" width="180" height="8" rx="4" fill="hsl(${m} 10% 78%)"/>`,
  quintal: (m) => `
    <rect width="800" height="600" fill="url(#ceu)"/>
    <rect y="300" width="800" height="300" fill="hsl(112 34% 46%)"/>
    <rect x="140" y="360" width="440" height="180" rx="18" fill="hsl(192 62% 52%)"/>
    <rect x="164" y="384" width="392" height="132" rx="12" fill="hsl(192 70% 64%)"/>
    <rect x="600" y="330" width="160" height="120" fill="hsl(${m} 16% 94%)"/>
    <path d="M584 334 680 274 776 334Z" fill="hsl(${m + 200} 26% 34%)"/>
    <circle cx="96" cy="252" r="62" fill="hsl(128 32% 38%)"/>
    <rect x="88" y="300" width="16" height="80" fill="hsl(28 32% 30%)"/>
    <rect x="240" y="270" width="14" height="70" fill="hsl(28 32% 34%)"/>
    <ellipse cx="247" cy="256" rx="52" ry="26" fill="hsl(112 40% 42%)"/>`,
  terreno: (m) => `
    <rect width="800" height="600" fill="url(#ceu)"/>
    <rect y="330" width="800" height="270" fill="hsl(46 38% 68%)"/>
    <path d="M0 330 800 330 800 380 0 420Z" fill="hsl(46 30% 60%)"/>
    <path d="M120 470 220 380 700 380 640 470Z" fill="hsl(52 40% 76%)" stroke="hsl(${m + 200} 30% 32%)" stroke-width="6" stroke-dasharray="18 12"/>
    <rect x="60" y="240" width="0" height="0"/>
    <path d="M0 330 130 250 280 300 430 236 620 300 800 246 800 330Z" fill="hsl(${m + 190} 22% 62%)" opacity=".55"/>
    <rect x="356" y="392" width="10" height="70" fill="hsl(28 32% 34%)"/>
    <rect x="366" y="392" width="88" height="40" fill="hsl(${m + 200} 30% 32%)"/>`,
  planta: (m) => `
    <rect width="800" height="600" fill="hsl(${m + 200} 40% 22%)"/>
    <g stroke="hsl(${m + 190} 40% 40%)" stroke-width="1">
      ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="600"/>`).join('')}
      ${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="${i * 50}" x2="800" y2="${i * 50}"/>`).join('')}
    </g>
    <g fill="none" stroke="hsl(46 90% 76%)" stroke-width="7">
      <rect x="110" y="100" width="580" height="400"/>
      <line x1="400" y1="100" x2="400" y2="330"/>
      <line x1="110" y1="330" x2="690" y2="330"/>
      <line x1="560" y1="330" x2="560" y2="500"/>
    </g>
    <g fill="none" stroke="hsl(46 90% 76%)" stroke-width="3" opacity=".8">
      <path d="M250 330 250 380 200 380"/>
      <path d="M470 100 470 150 520 150"/>
    </g>`,
}

export function foto(cena: Cena, matiz = 205): string {
  const desenho = CENAS[cena] ?? CENAS.fachada
  return uri(moldura(matiz, desenho(matiz)))
}

/** Fallback (Padrão 9): nenhuma tela quebra por falta de imagem. */
export const FOTO_RESERVA = foto('planta', 210)
