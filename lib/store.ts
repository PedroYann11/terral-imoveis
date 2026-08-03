import { foto } from './fotos'
import { hojeISO, somarDias } from './masks'
import type {
  Disponibilidade,
  Estado,
  Imovel,
  StatusVisita,
  Tema,
  Visita,
} from './tipos'

/**
 * "Banco de dados" da demonstração: memória + localStorage.
 * Nenhum backend. Toda leitura tem valor de reserva (Padrão 9) e toda
 * remoção é suave (`ativo: false`), para o histórico do painel nunca sumir.
 */

const CHAVE = 'terral-imoveis:v1'

export const TEMA_PADRAO: Tema = { primaria: '#1D4E42', destaque: '#E8A33D' }

const HOJE = hojeISO()

const novoId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

function imovel(base: Partial<Imovel> & { codigo: string; titulo: string }): Imovel {
  return {
    id: base.codigo.toLowerCase(),
    codigo: base.codigo,
    titulo: base.titulo,
    tipo: base.tipo ?? 'casa',
    finalidade: base.finalidade ?? 'venda',
    preco: base.preco ?? 0,
    condominio: base.condominio ?? 0,
    quartos: base.quartos ?? 0,
    banheiros: base.banheiros ?? 0,
    vagas: base.vagas ?? 0,
    area: base.area ?? 0,
    bairro: base.bairro ?? 'Centro',
    cidade: base.cidade ?? 'Juazeiro do Norte',
    endereco: base.endereco ?? '',
    lat: base.lat ?? -7.213,
    lng: base.lng ?? -39.315,
    descricao: base.descricao ?? '',
    destaques: base.destaques ?? [],
    fotos: base.fotos ?? [],
    disponivel: base.disponivel ?? true,
    ativo: base.ativo ?? true,
    visualizacoes: base.visualizacoes ?? 0,
    criadoEm: base.criadoEm ?? HOJE,
  }
}

const IMOVEIS_INICIAIS: Imovel[] = [
  imovel({
    codigo: 'CAR-104',
    titulo: 'Casa com varanda de arco na Lagoa Seca',
    tipo: 'casa',
    finalidade: 'venda',
    preco: 890000,
    quartos: 4,
    banheiros: 4,
    vagas: 3,
    area: 280,
    bairro: 'Lagoa Seca',
    cidade: 'Juazeiro do Norte',
    endereco: 'Rua José Marrocos, 412',
    lat: -7.198,
    lng: -39.332,
    descricao:
      'Projeto de 2019 em terreno de esquina, com pé-direito alto na sala e varanda voltada para o poente — a parte da casa que a família mais usa das cinco da tarde em diante. Quatro suítes, uma delas no térreo.',
    destaques: ['4 suítes', 'Varanda para o poente', 'Terreno de esquina', 'Poço artesiano'],
    fotos: [foto('fachada', 205), foto('sala', 205), foto('quintal', 205), foto('quarto', 205)],
    visualizacoes: 1284,
    criadoEm: somarDias(HOJE, -96),
  }),
  imovel({
    codigo: 'CAR-087',
    titulo: 'Apartamento de 3 quartos no Triângulo',
    tipo: 'apartamento',
    finalidade: 'venda',
    preco: 420000,
    condominio: 640,
    quartos: 3,
    banheiros: 2,
    vagas: 2,
    area: 98,
    bairro: 'Triângulo',
    cidade: 'Juazeiro do Norte',
    endereco: 'Av. Leão Sampaio, 1190 — Torre B, 7º andar',
    lat: -7.218,
    lng: -39.311,
    descricao:
      'Sétimo andar, sol da manhã na sala e vista aberta para a Serra do Araripe. Prédio com elevador social e de serviço, portaria 24 horas e duas vagas cobertas na mesma fileira.',
    destaques: ['Vista para o Araripe', 'Duas vagas cobertas', 'Portaria 24h', 'Andar alto'],
    fotos: [foto('sala', 218), foto('cozinha', 218), foto('quarto', 218), foto('planta', 218)],
    visualizacoes: 973,
    criadoEm: somarDias(HOJE, -61),
  }),
  imovel({
    codigo: 'CAR-063',
    titulo: 'Casa térrea a duas quadras do Seminário',
    tipo: 'casa',
    finalidade: 'aluguel',
    preco: 2400,
    quartos: 3,
    banheiros: 2,
    vagas: 2,
    area: 140,
    bairro: 'Seminário',
    cidade: 'Crato',
    endereco: 'Rua Padre Ibiapina, 87',
    lat: -7.229,
    lng: -39.413,
    descricao:
      'Casa de rua arborizada, com quintal nos fundos que já tem cajueiro e área coberta para churrasqueira. Cozinha reformada em 2023. Aceita pet de porte médio.',
    destaques: ['Quintal com cajueiro', 'Aceita pet', 'Rua arborizada', 'Cozinha reformada'],
    fotos: [foto('fachada', 150), foto('quintal', 150), foto('cozinha', 150)],
    visualizacoes: 741,
    criadoEm: somarDias(HOJE, -34),
  }),
  imovel({
    codigo: 'CAR-121',
    titulo: 'Terreno plano de 450 m² no Granjeiro',
    tipo: 'terreno',
    finalidade: 'venda',
    preco: 195000,
    area: 450,
    bairro: 'Granjeiro',
    cidade: 'Crato',
    endereco: 'Loteamento Alto do Granjeiro, quadra 7, lote 12',
    lat: -7.247,
    lng: -39.398,
    descricao:
      'Lote 15 × 30, plano, com meio-fio e rede de água já na porta. Documentação em cartório, pronto para financiar a construção.',
    destaques: ['15 × 30 metros', 'Plano', 'Escritura registrada', 'Água e energia na rua'],
    fotos: [foto('terreno', 40), foto('planta', 190)],
    visualizacoes: 508,
    criadoEm: somarDias(HOJE, -19),
  }),
  imovel({
    codigo: 'CAR-045',
    titulo: 'Apartamento de 2 quartos no centro de Barbalha',
    tipo: 'apartamento',
    finalidade: 'aluguel',
    preco: 1650,
    condominio: 380,
    quartos: 2,
    banheiros: 1,
    vagas: 1,
    area: 66,
    bairro: 'Centro',
    cidade: 'Barbalha',
    endereco: 'Rua Princesa Isabel, 233 — apto 402',
    lat: -7.309,
    lng: -39.302,
    descricao:
      'A três minutos a pé da praça e do Hospital São Vicente. Mobiliado com armários na cozinha e nos dois quartos. Bom para quem faz plantão e quer chegar andando.',
    destaques: ['Perto do hospital', 'Armários embutidos', 'Elevador', 'Condomínio baixo'],
    fotos: [foto('sala', 230), foto('quarto', 230), foto('cozinha', 230)],
    visualizacoes: 662,
    criadoEm: somarDias(HOJE, -12),
  }),
  imovel({
    codigo: 'CAR-112',
    titulo: 'Chácara com nascente em Arajara',
    tipo: 'rural',
    finalidade: 'venda',
    preco: 640000,
    quartos: 3,
    banheiros: 3,
    vagas: 4,
    area: 2000,
    bairro: 'Arajara',
    cidade: 'Barbalha',
    endereco: 'Estrada de Arajara, km 4',
    lat: -7.354,
    lng: -39.409,
    descricao:
      'Dois mil metros no pé da serra, com nascente própria e piscina de água corrente. Casa sede de três quartos, cozinha externa e galpão que hoje serve de garagem para quatro carros.',
    destaques: ['Nascente própria', 'Piscina', 'Galpão', 'Clima de serra'],
    fotos: [foto('quintal', 120), foto('fachada', 120), foto('sala', 120)],
    visualizacoes: 1442,
    criadoEm: somarDias(HOJE, -77),
  }),
  imovel({
    codigo: 'CAR-078',
    titulo: 'Sala comercial na Av. Padre Cícero',
    tipo: 'comercial',
    finalidade: 'aluguel',
    preco: 3200,
    condominio: 520,
    banheiros: 2,
    vagas: 2,
    area: 85,
    bairro: 'São José',
    cidade: 'Juazeiro do Norte',
    endereco: 'Av. Padre Cícero, 2455 — sala 304',
    lat: -7.229,
    lng: -39.316,
    descricao:
      'Sala de esquina no terceiro andar, com fachada de vidro para a avenida. Ar-condicionado instalado, ponto de rede em todas as estações e dois banheiros.',
    destaques: ['Fachada para a avenida', 'Ar-condicionado', 'Cabeamento pronto', 'Estacionamento'],
    fotos: [foto('planta', 200), foto('sala', 200)],
    visualizacoes: 389,
    criadoEm: somarDias(HOJE, -8),
  }),
  imovel({
    codigo: 'CAR-135',
    titulo: 'Casa em condomínio fechado na Vila Alta',
    tipo: 'casa',
    finalidade: 'venda',
    preco: 1250000,
    condominio: 890,
    quartos: 4,
    banheiros: 5,
    vagas: 4,
    area: 340,
    bairro: 'Vila Alta',
    cidade: 'Crato',
    endereco: 'Condomínio Serra Verde, rua 3, casa 18',
    lat: -7.238,
    lng: -39.402,
    descricao:
      'Casa nova, entregue este ano, em condomínio com portaria, quadra e área de caminhada. Living integrado à área gourmet, piscina com prainha e cozinha com ilha central.',
    destaques: ['Condomínio fechado', 'Piscina com prainha', 'Área gourmet', 'Casa nova'],
    fotos: [foto('fachada', 170), foto('quintal', 170), foto('cozinha', 170), foto('quarto', 170)],
    visualizacoes: 1817,
    criadoEm: somarDias(HOJE, -5),
  }),
]

const VISITAS_INICIAIS: Visita[] = [
  {
    id: 'v-001',
    imovelId: 'car-104',
    nome: 'Marina Alencar',
    telefone: '(88) 9 9271-7158',
    email: 'marina.alencar@email.com',
    data: somarDias(HOJE, 1),
    hora: '09:00',
    mensagem: 'Posso levar meu marido junto?',
    status: 'confirmada',
    criadoEm: somarDias(HOJE, -2),
  },
  {
    id: 'v-002',
    imovelId: 'car-135',
    nome: 'Rogério Belmiro',
    telefone: '(88) 9 9812-4407',
    email: 'rogerio.belmiro@email.com',
    data: somarDias(HOJE, 1),
    hora: '15:30',
    mensagem: '',
    status: 'pendente',
    criadoEm: somarDias(HOJE, -1),
  },
  {
    id: 'v-003',
    imovelId: 'car-087',
    nome: 'Cleide Nogueira',
    telefone: '(88) 9 9145-2290',
    email: 'cleide.nog@email.com',
    data: somarDias(HOJE, 3),
    hora: '10:30',
    mensagem: 'Gostaria de ver a vaga de garagem também.',
    status: 'pendente',
    criadoEm: HOJE,
  },
  {
    id: 'v-004',
    imovelId: 'car-112',
    nome: 'Antônio Sávio',
    telefone: '(88) 9 8802-3311',
    email: 'savio.arajara@email.com',
    data: somarDias(HOJE, -4),
    hora: '16:00',
    mensagem: '',
    status: 'concluida',
    criadoEm: somarDias(HOJE, -9),
  },
  {
    id: 'v-005',
    imovelId: 'car-063',
    nome: 'Juliana Peixoto',
    telefone: '(88) 9 9330-7712',
    email: 'ju.peixoto@email.com',
    data: somarDias(HOJE, -6),
    hora: '08:30',
    mensagem: 'Tenho um cachorro de porte médio.',
    status: 'concluida',
    criadoEm: somarDias(HOJE, -11),
  },
  {
    id: 'v-006',
    imovelId: 'car-045',
    nome: 'Wagner Torres',
    telefone: '(88) 9 9007-5521',
    email: 'wagner.t@email.com',
    data: somarDias(HOJE, -2),
    hora: '17:00',
    mensagem: '',
    status: 'cancelada',
    criadoEm: somarDias(HOJE, -8),
  },
  {
    id: 'v-007',
    imovelId: 'car-104',
    nome: 'Fabiana Duarte',
    telefone: '(88) 9 9654-1188',
    email: 'fabiana.duarte@email.com',
    data: somarDias(HOJE, -13),
    hora: '11:00',
    mensagem: '',
    status: 'concluida',
    criadoEm: somarDias(HOJE, -17),
  },
  {
    id: 'v-008',
    imovelId: 'car-121',
    nome: 'Elias Moura',
    telefone: '(88) 9 9421-3050',
    email: 'elias.moura@email.com',
    data: somarDias(HOJE, -20),
    hora: '14:00',
    mensagem: '',
    status: 'concluida',
    criadoEm: somarDias(HOJE, -24),
  },
]

/** Padrão 6: disponibilidade por dia da semana + bloqueio de datas. */
const DISPONIBILIDADE_INICIAL: Disponibilidade = {
  0: { aberto: false, inicio: '08:00', fim: '12:00', intervalo: 60 },
  1: { aberto: true, inicio: '08:00', fim: '18:00', intervalo: 60 },
  2: { aberto: true, inicio: '08:00', fim: '18:00', intervalo: 60 },
  3: { aberto: true, inicio: '08:00', fim: '18:00', intervalo: 60 },
  4: { aberto: true, inicio: '08:00', fim: '18:00', intervalo: 60 },
  5: { aberto: true, inicio: '08:00', fim: '17:00', intervalo: 60 },
  6: { aberto: true, inicio: '08:00', fim: '12:00', intervalo: 30 },
}

export const ESTADO_INICIAL: Estado = {
  imoveis: IMOVEIS_INICIAIS,
  visitas: VISITAS_INICIAIS,
  disponibilidade: DISPONIBILIDADE_INICIAL,
  bloqueios: [somarDias(HOJE, 5)],
  tema: TEMA_PADRAO,
}

let estado: Estado = ESTADO_INICIAL
let carregado = false
const ouvintes = new Set<() => void>()

export function subscrever(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte)
  return () => {
    ouvintes.delete(ouvinte)
  }
}

export function instantaneo(): Estado {
  return estado
}

export function instantaneoServidor(): Estado {
  return ESTADO_INICIAL
}

function avisar() {
  ouvintes.forEach((ouvinte) => ouvinte())
}

function salvar() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(estado))
  } catch {
    /* cota cheia ou modo privado: a demonstração segue só com a memória */
  }
}

function aplicar(mudanca: Partial<Estado>) {
  estado = { ...estado, ...mudanca }
  salvar()
  avisar()
}

/** Chamado uma única vez, depois da hidratação, pelo <Loja />. */
export function carregarDoNavegador() {
  if (carregado || typeof window === 'undefined') return
  carregado = true
  try {
    const bruto = window.localStorage.getItem(CHAVE)
    if (!bruto) return
    const salvo = JSON.parse(bruto) as Partial<Estado>
    estado = {
      imoveis: Array.isArray(salvo.imoveis) && salvo.imoveis.length ? salvo.imoveis : ESTADO_INICIAL.imoveis,
      visitas: Array.isArray(salvo.visitas) ? salvo.visitas : ESTADO_INICIAL.visitas,
      disponibilidade: salvo.disponibilidade ?? ESTADO_INICIAL.disponibilidade,
      bloqueios: Array.isArray(salvo.bloqueios) ? salvo.bloqueios : ESTADO_INICIAL.bloqueios,
      tema: { ...TEMA_PADRAO, ...(salvo.tema ?? {}) },
    }
    avisar()
  } catch {
    estado = ESTADO_INICIAL
  }
}

export function restaurarDemonstracao() {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(CHAVE)
    } catch {
      /* ignora */
    }
  }
  estado = ESTADO_INICIAL
  avisar()
}

/* ---------- leituras com reserva (Padrão 9) ---------- */

export function listarImoveis(): Imovel[] {
  return (estado.imoveis ?? []).filter((i) => i.ativo)
}

export function buscarImovel(id: string): Imovel | undefined {
  return (estado.imoveis ?? []).find((i) => i.id === id || i.codigo.toLowerCase() === id?.toLowerCase())
}

export function visitasDoImovel(imovelId: string): Visita[] {
  return (estado.visitas ?? []).filter((v) => v.imovelId === imovelId)
}

/* ---------- ações do painel ---------- */

export function proximoCodigo(): string {
  const numeros = (estado.imoveis ?? [])
    .map((i) => Number(i.codigo.split('-')[1]))
    .filter((n) => Number.isFinite(n))
  const maior = numeros.length ? Math.max(...numeros) : 100
  return `CAR-${String(maior + 1).padStart(3, '0')}`
}

export function criarImovel(dados: Partial<Imovel>): Imovel {
  const codigo = dados.codigo || proximoCodigo()
  const novo = imovel({ ...dados, codigo, titulo: dados.titulo || 'Imóvel sem título' })
  novo.id = novoId()
  novo.criadoEm = hojeISO()
  aplicar({ imoveis: [novo, ...(estado.imoveis ?? [])] })
  return novo
}

export function atualizarImovel(id: string, dados: Partial<Imovel>) {
  aplicar({
    imoveis: (estado.imoveis ?? []).map((i) => (i.id === id ? { ...i, ...dados, id: i.id } : i)),
  })
}

export function alternarDisponibilidade(id: string) {
  aplicar({
    imoveis: (estado.imoveis ?? []).map((i) => (i.id === id ? { ...i, disponivel: !i.disponivel } : i)),
  })
}

/** Arquivar, não apagar: o histórico de visitas continua fazendo sentido. */
export function arquivarImovel(id: string) {
  aplicar({
    imoveis: (estado.imoveis ?? []).map((i) => (i.id === id ? { ...i, ativo: false, disponivel: false } : i)),
  })
}

export function restaurarImovel(id: string) {
  aplicar({
    imoveis: (estado.imoveis ?? []).map((i) => (i.id === id ? { ...i, ativo: true } : i)),
  })
}

export function registrarVisualizacao(id: string) {
  aplicar({
    imoveis: (estado.imoveis ?? []).map((i) =>
      i.id === id ? { ...i, visualizacoes: (i.visualizacoes ?? 0) + 1 } : i,
    ),
  })
}

export function marcarVisita(dados: Omit<Visita, 'id' | 'status' | 'criadoEm'>): Visita {
  const nova: Visita = { ...dados, id: novoId(), status: 'pendente', criadoEm: hojeISO() }
  aplicar({ visitas: [nova, ...(estado.visitas ?? [])] })
  return nova
}

export function mudarStatusVisita(id: string, status: StatusVisita) {
  aplicar({ visitas: (estado.visitas ?? []).map((v) => (v.id === id ? { ...v, status } : v)) })
}

export function definirTema(tema: Partial<Tema>) {
  aplicar({ tema: { ...TEMA_PADRAO, ...estado.tema, ...tema } })
}

export function definirDisponibilidade(dia: number, dados: Partial<Estado['disponibilidade'][number]>) {
  const atual = estado.disponibilidade ?? DISPONIBILIDADE_INICIAL
  aplicar({
    disponibilidade: { ...atual, [dia]: { ...atual[dia], ...dados } },
  })
}

export function alternarBloqueio(data: string) {
  const atuais = estado.bloqueios ?? []
  aplicar({
    bloqueios: atuais.includes(data) ? atuais.filter((d) => d !== data) : [...atuais, data].sort(),
  })
}
