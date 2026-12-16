/**
 * A camada de foto. É o único arquivo que sabe DE ONDE vem a imagem.
 *
 * Hoje, na demonstração: um acervo de fotos livres em
 * `/public/fotos/acervo/<cena>-<n>.jpg`, com uma versão pequena em
 * `acervo/p/` para lista e cartão. Nenhuma foto de imóvel real de
 * terceiros entra aqui — a origem de cada arquivo está em
 * `public/fotos/CREDITOS.md`.
 *
 * Amanhã, com contrato: a foto que a corretora subir, em link assinado do
 * Cloudflare R2. Troca-se `caminhoDaFoto()` e mais nada: nenhuma tela monta
 * caminho de foto à mão.
 */

import type { TipoImovel } from './tipos'

export type Cena =
  | 'fachada'
  | 'predio'
  | 'sala'
  | 'quarto'
  | 'cozinha'
  | 'banheiro'
  | 'comercial'
  | 'rural'
  | 'terreno'

/** Quantos arquivos existem de cada cena. Mudou a pasta, muda aqui. */
const ACERVO: Record<Cena, number> = {
  fachada: 24,
  predio: 3,
  sala: 23,
  quarto: 6,
  cozinha: 3,
  banheiro: 1,
  comercial: 5,
  rural: 4,
  terreno: 3,
}

/**
 * A ordem das cenas na galeria de cada tipo de imóvel. A primeira é a capa:
 * casa mostra fachada, apartamento mostra a sala (foto de prédio vende
 * menos que foto de sala), terreno mostra o terreno.
 */
const ROTEIRO: Record<TipoImovel, Cena[]> = {
  casa: ['fachada', 'sala', 'cozinha', 'quarto', 'banheiro', 'sala', 'quarto'],
  apartamento: ['sala', 'cozinha', 'quarto', 'banheiro', 'predio', 'sala', 'quarto'],
  terreno: ['terreno', 'terreno', 'terreno', 'fachada', 'terreno', 'fachada', 'terreno'],
  comercial: ['comercial', 'comercial', 'comercial', 'sala', 'comercial', 'sala', 'comercial'],
  rural: ['rural', 'rural', 'sala', 'cozinha', 'quarto', 'rural', 'sala'],
}

/* ------------------------------------------------------------------ *
 *  Reserva: nenhuma tela quebra por falta de imagem
 * ------------------------------------------------------------------ */

const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`

/**
 * Um retângulo sóbrio com a silhueta de um telhado. Não finge ser foto:
 * serve de reserva para imóvel sem foto nenhuma.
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

/* ------------------------------------------------------------------ *
 *  O caminho de uma foto
 * ------------------------------------------------------------------ */

export function caminhoDaFoto(nome: string, pequena = false): string {
  return `/fotos/acervo/${pequena ? 'p/' : ''}${nome}.jpg`
}

/** A versão pequena (560px) de uma foto do acervo, para lista e cartão. */
export function pequena(caminho: string): string {
  return caminho.replace('/acervo/', '/acervo/p/')
}

/**
 * As fotos de um imóvel, na ordem — a primeira é a capa.
 *
 * `ordem` é a posição do imóvel na lista: é ela que faz dois imóveis
 * seguidos do mesmo tipo nunca abrirem com a mesma capa.
 */
export function fotosDe(
  pasta: string,
  quantidade: number,
  tipo: TipoImovel = 'casa',
  ordem = 0,
): string[] {
  const roteiro = ROTEIRO[tipo]
  const salto = matizDe(pasta)
  return Array.from({ length: quantidade }, (_, i) => {
    const cena = roteiro[i % roteiro.length]
    const total = ACERVO[cena]
    // A capa anda de um em um por imóvel; as de dentro variam pela pasta.
    const n = (i === 0 ? ordem : ordem + salto + i * 3) % total
    return caminhoDaFoto(`${cena}-${String(n + 1).padStart(2, '0')}`)
  })
}
