/**
 * Os ícones do sistema, em traço, desenhados à mão num arquivo só.
 *
 * Sem biblioteca: são poucos, e uma dependência inteira para 30 caminhos
 * custa mais do que vale. Todos no mesmo grid de 24, mesma espessura,
 * `currentColor` — herdam a cor de quem os usa.
 */

export type NomeIcone =
  | 'casa'
  | 'predio'
  | 'terreno'
  | 'loja'
  | 'campo'
  | 'pessoas'
  | 'pessoa'
  | 'agenda'
  | 'relogio'
  | 'funil'
  | 'contrato'
  | 'dinheiro'
  | 'grafico'
  | 'pincel'
  | 'equipe'
  | 'painel'
  | 'busca'
  | 'filtro'
  | 'mais'
  | 'fechar'
  | 'seta-direita'
  | 'seta-esquerda'
  | 'seta-baixo'
  | 'seta-cima'
  | 'certo'
  | 'alerta'
  | 'info'
  | 'whatsapp'
  | 'telefone'
  | 'email'
  | 'mapa'
  | 'foto'
  | 'estrela'
  | 'olho'
  | 'lapis'
  | 'lixeira'
  | 'imprimir'
  | 'sair'
  | 'cama'
  | 'banho'
  | 'carro'
  | 'regua'
  | 'menu'

const CAMINHOS: Record<NomeIcone, string> = {
  casa: 'M3 10.5 12 3l9 7.5M5.5 9.5V20h13V9.5M10 20v-5h4v5',
  predio: 'M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 10h5a1 1 0 0 1 1 1v10M7 8h3M7 12h3M7 16h3M17 14h1M17 18h1M2 21h20',
  terreno: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-4h6v4',
  loja: 'M3 9 4.5 4h15L21 9M3 9h18M3 9v11h18V9M8 20v-6h5v6',
  campo: 'M3 20h18M4 20v-6M4 14c0-3 2-5 4-5M20 20v-8M20 12c0-2-1.5-4-3.5-4M9 20v-5a3 3 0 0 1 6 0v5M12 9V4',
  pessoas: 'M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 20v-1.5a4 4 0 0 0-3-3.87M16 3.63a4 4 0 0 1 0 7.75',
  pessoa: 'M19 20v-1.5a5 5 0 0 0-5-5h-4a5 5 0 0 0-5 5V20M12 10.5a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5',
  agenda: 'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 9.5h16M8.5 3v4M15.5 3v4M8 13h2M8 16.5h2M14 13h2',
  relogio: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5.2l3.2 2',
  funil: 'M3.5 4.5h17l-6.5 8V20l-4-2.5v-5z',
  contrato: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 15.5h6M9 19h3',
  dinheiro: 'M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6.5 9.5h.01M17.5 14.5h.01',
  grafico: 'M4 20V4M4 20h16M8 20v-6M12.5 20V9M17 20v-9.5',
  pincel: 'M4 20c0-2 1.5-3 3-3s3 1 3 3-1.5 2-3 2-3 0-3-2ZM8.5 16.5 17 5a2 2 0 0 1 3 3L8.5 16.5',
  equipe: 'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M5 21v-1a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v1M19 8.5h3M20.5 7v3',
  painel: 'M4 4h7v7H4zM13 4h7v4.5h-7zM13 10.5h7V20h-7zM4 13h7v7H4z',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l4.5 4.5',
  filtro: 'M4 6.5h16M7 12h10M10 17.5h4',
  mais: 'M12 5v14M5 12h14',
  fechar: 'M6 6l12 12M18 6 6 18',
  'seta-direita': 'M5 12h13M13 6.5 18.5 12 13 17.5',
  'seta-esquerda': 'M19 12H6M11 6.5 5.5 12 11 17.5',
  'seta-baixo': 'M12 5v13M6.5 12.5 12 18l5.5-5.5',
  'seta-cima': 'M12 19V6M6.5 11.5 12 6l5.5 5.5',
  certo: 'M5 12.5 10 17.5 19 7',
  alerta: 'M12 3.5 22 20H2zM12 10v4.5M12 17.2h.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5.5M12 7.8h.01',
  whatsapp:
    'M3.5 20.5 5 16.3A8 8 0 1 1 8 19.2zM8.6 9.1c.3-.7.6-.7.9-.7h.7c.2 0 .5 0 .7.6l.8 2c.1.3 0 .5-.1.7l-.5.6c-.2.2-.3.4-.1.7.5.9 1.5 1.9 2.6 2.4.3.2.5.1.7-.1l.6-.7c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.3.5.5 0 .9-.6 1.8-1 2-.4.2-1 .4-2.2 0a10.3 10.3 0 0 1-6-6c-.4-1-.4-1.9-.1-2.8',
  telefone:
    'M6 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5v3c0 .8-.7 1.5-1.5 1.5A16 16 0 0 1 4.5 5 1.5 1.5 0 0 1 6 3.5',
  email: 'M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zM3.5 6.8 12 13l8.5-6.2',
  mapa: 'M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  foto: 'M3 7.5A1.5 1.5 0 0 1 4.5 6h3L9 4h6l1.5 2h3A1.5 1.5 0 0 1 21 7.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7',
  estrela: 'm12 3.8 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 10l5.9-.9z',
  olho: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  lapis: 'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17zM14.5 6.5l3 3',
  lixeira: 'M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5 7.5 20h9l1-13.5M10.5 10v6M13.5 10v6',
  imprimir: 'M7 9V3.5h10V9M6 18H4.5A1.5 1.5 0 0 1 3 16.5v-5A1.5 1.5 0 0 1 4.5 10h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H18M7 14h10v6.5H7z',
  sair: 'M15 4.5h3.5A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5H15M11 8.5 14.5 12 11 15.5M14 12H4',
  cama: 'M3 19v-8M3 13h18v6M21 19v-4.5a2.5 2.5 0 0 0-2.5-2.5H10V8.5h7.5A3.5 3.5 0 0 1 21 12M6.5 10.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
  banho: 'M4 11.5h16v2a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 13.5zM7 11.5V5.8A1.8 1.8 0 0 1 8.8 4c1 0 1.8.8 1.8 1.8M7.5 18l-1 2.5M16.5 18l1 2.5',
  carro: 'M4.5 16.5v2.5h2.5v-2.5M17 16.5V19h2.5v-2.5M3 16.5v-4l2-5h14l2 5v4zM3 12.5h18M6.5 14.5h.01M17.5 14.5h.01',
  regua: 'M3.5 8.5h17v7h-17zM7 8.5v3M10.5 8.5v2M14 8.5v3M17.5 8.5v2',
  menu: 'M4 7h16M4 12h16M4 17h16',
}

type Props = {
  nome: NomeIcone
  tamanho?: number
  /** Espessura do traço. 1.6 é o padrão do sistema. */
  traco?: number
  className?: string
}

export default function Icone({ nome, tamanho = 18, traco = 1.6, className }: Props) {
  return (
    <svg
      className={className}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ flexShrink: 0 }}
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  )
}

/** O ícone de cada tipo de imóvel. Usado na lista, no mapa e no filtro. */
export const ICONE_TIPO: Record<string, NomeIcone> = {
  casa: 'casa',
  apartamento: 'predio',
  terreno: 'terreno',
  comercial: 'loja',
  rural: 'campo',
}
