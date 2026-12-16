/**
 * A camada de foto. É o único arquivo que sabe DE ONDE vem a imagem.
 *
 * Hoje: arquivos em `/public/fotos/<pasta>/<n>.jpg`.
 * Amanhã (se o contrato fechar): link assinado do Cloudflare R2, trocando
 * só `caminhoDaFoto()`. Nenhuma tela monta caminho de foto à mão.
 *
 * Enquanto as fotos reais não entram, `RESERVA` segura o layout: um SVG
 * gerado aqui mesmo, sem link externo, que nunca falha nem expira.
 */

export type Cena = 'fachada' | 'sala' | 'quarto' | 'cozinha' | 'quintal' | 'terreno' | 'planta'

/* ------------------------------------------------------------------ *
 *  Reserva: nenhuma tela quebra por falta de imagem
 * ------------------------------------------------------------------ */

const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`

/**
 * Um retângulo sóbrio com a silhueta de um telhado. Não finge ser foto:
 * quando a foto real entrar, a diferença tem de ser óbvia.
 */
function placa(matiz: number): string {
  return uri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
      <defs>
        <linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="hsl(${matiz} 14% 88%)"/>
          <stop offset="1" stop-color="hsl(${matiz} 16% 78%)"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#f)"/>
      <g fill="none" stroke="hsl(${matiz} 20% 58%)" stroke-width="6" stroke-linejoin="round">
        <path d="M470 430 600 330 730 430"/>
        <path d="M500 430 500 540 700 540 700 430"/>
      </g>
      <rect x="566" y="470" width="68" height="70" fill="hsl(${matiz} 20% 58%)" opacity=".35"/>
    </svg>`)
}

export const RESERVA = placa(206)

/** Matiz estável a partir de um texto: a mesma semente dá sempre a mesma cor. */
function matizDe(semente: string): number {
  let soma = 0
  for (let i = 0; i < semente.length; i += 1) soma += semente.charCodeAt(i)
  return 190 + (soma % 40)
}

/** Reserva com variação, para uma grade de cartões não ficar toda igual. */
export function reservaDe(semente: string): string {
  return placa(matizDe(semente))
}

/**
 * Vire para `true` quando as fotos de verdade estiverem em
 * `public/fotos/<pasta>/1.jpg`, `2.jpg`...
 *
 * Enquanto é `false`, `fotosDe()` devolve a placa desenhada aqui mesmo.
 * Isso não é só estética: apontar para arquivo que não existe faria o
 * navegador pedir e levar 404 em cada foto de cada linha da lista — umas
 * 50 requisições perdidas por tela.
 */
export const TEM_FOTOS_REAIS = false

export function caminhoDaFoto(pasta: string, numero: number): string {
  return `/fotos/${pasta}/${numero}.jpg`
}

/** Os caminhos das N fotos de um imóvel, na ordem. A primeira é a capa. */
export function fotosDe(pasta: string, quantidade: number): string[] {
  return Array.from({ length: quantidade }, (_, i) =>
    TEM_FOTOS_REAIS ? caminhoDaFoto(pasta, i + 1) : placa(matizDe(`${pasta}${i}`)),
  )
}

