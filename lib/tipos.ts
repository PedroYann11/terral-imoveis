export type Finalidade = 'venda' | 'aluguel'

export type TipoImovel = 'casa' | 'apartamento' | 'terreno' | 'comercial' | 'rural'

export type Imovel = {
  id: string
  /** Código de referência da imobiliária, ex.: CAR-014. É o "número" que o corretor usa no telefone. */
  codigo: string
  titulo: string
  tipo: TipoImovel
  finalidade: Finalidade
  preco: number
  condominio: number
  quartos: number
  banheiros: number
  vagas: number
  area: number
  bairro: string
  cidade: string
  endereco: string
  lat: number
  lng: number
  descricao: string
  destaques: string[]
  /** URLs ou data-URIs. Nunca hotlink: as fotos de demonstração são SVG gerado localmente. */
  fotos: string[]
  disponivel: boolean
  /** Remoção suave (Padrão 4): nunca apagamos, arquivamos. */
  ativo: boolean
  visualizacoes: number
  criadoEm: string
}

export type StatusVisita = 'pendente' | 'confirmada' | 'concluida' | 'cancelada'

export type Visita = {
  id: string
  imovelId: string
  nome: string
  telefone: string
  email: string
  /** AAAA-MM-DD */
  data: string
  /** HH:MM */
  hora: string
  mensagem: string
  status: StatusVisita
  criadoEm: string
}

export type DiaAtendimento = {
  aberto: boolean
  /** HH:MM */
  inicio: string
  /** HH:MM */
  fim: string
  /** minutos entre um horário e o próximo */
  intervalo: number
}

/** Chave = dia da semana (0 = domingo). */
export type Disponibilidade = Record<number, DiaAtendimento>

export type Tema = {
  primaria: string
  destaque: string
}

export type Estado = {
  imoveis: Imovel[]
  visitas: Visita[]
  disponibilidade: Disponibilidade
  /** Datas AAAA-MM-DD bloqueadas (feriado, agenda cheia). */
  bloqueios: string[]
  tema: Tema
}
