import { fotosDe } from '@/lib/fotos'
import { hojeISO, somarDias } from '@/lib/formato'
import type { Imovel, SituacaoImovel, TipoImovel } from '@/lib/tipos'

/**
 * A carteira da demonstração: 40 imóveis nas três cidades, com mistura de
 * venda e aluguel, cinco tipos e preço de R$ 95 mil a R$ 1,9 milhão.
 *
 * Tudo inventado. Os endereços usam ruas e bairros que existem, mas os
 * números são fictícios e nenhum imóvel aqui é de alguém de verdade.
 */

const HOJE = hojeISO()

type Entrada = {
  cod: string
  titulo: string
  tipo: TipoImovel
  fin: 'venda' | 'aluguel'
  sit?: SituacaoImovel
  preco: number
  cond?: number
  iptu?: number
  q?: number
  su?: number
  ban?: number
  vg?: number
  area: number
  lote?: number
  bairro: string
  cidade: string
  endereco: string
  lat: number
  lng: number
  dono: string
  corretor: string
  desc: string
  dest: string[]
  pasta: string
  nfotos: number
  dias: number
  vis: number
  destaque?: boolean
  exclusivo?: number
}

function im(e: Entrada, ordem: number): Imovel {
  return {
    id: e.cod.toLowerCase(),
    codigo: e.cod,
    titulo: e.titulo,
    tipo: e.tipo,
    finalidade: e.fin,
    situacao: e.sit ?? 'disponivel',
    preco: e.preco,
    condominio: e.cond ?? 0,
    iptu: e.iptu ?? 0,
    quartos: e.q ?? 0,
    suites: e.su ?? 0,
    banheiros: e.ban ?? 0,
    vagas: e.vg ?? 0,
    area: e.area,
    areaTerreno: e.lote ?? e.area,
    bairro: e.bairro,
    cidade: e.cidade,
    endereco: e.endereco,
    lat: e.lat,
    lng: e.lng,
    descricao: e.desc,
    destaques: e.dest,
    fotos: fotosDe(e.pasta, e.nfotos, e.tipo, ordem),
    proprietarioId: e.dono,
    corretorId: e.corretor,
    destaque: e.destaque ?? false,
    exclusivoAte: e.exclusivo ? somarDias(HOJE, e.exclusivo) : null,
    visualizacoes: e.vis,
    criadoEm: somarDias(HOJE, -e.dias),
    ativo: true,
  }
}

const ENTRADAS: Entrada[] = [
  /* ---------- Juazeiro do Norte · venda ---------- */
  {
    cod: 'TER-104', titulo: 'Casa de esquina com varanda na Lagoa Seca',
    tipo: 'casa', fin: 'venda', preco: 890000, iptu: 1840,
    q: 4, su: 4, ban: 5, vg: 3, area: 280, lote: 420,
    bairro: 'Lagoa Seca', cidade: 'Juazeiro do Norte', endereco: 'Rua José Marrocos, 412',
    lat: -7.1981, lng: -39.3322, dono: 'prop-01', corretor: 'm-nivaldo',
    desc: 'Projeto de 2019 em terreno de esquina, com pé-direito alto na sala e varanda voltada para o poente — a parte da casa que a família mais usa das cinco da tarde em diante. Quatro suítes, uma delas no térreo.',
    dest: ['4 suítes', 'Varanda para o poente', 'Terreno de esquina', 'Poço artesiano'],
    pasta: 'ter-104', nfotos: 6, dias: 96, vis: 1284, destaque: true, exclusivo: 74,
  },
  {
    cod: 'TER-135', titulo: 'Casa nova em condomínio fechado na Vila Alta',
    tipo: 'casa', fin: 'venda', preco: 1250000, cond: 890, iptu: 2600,
    q: 4, su: 3, ban: 5, vg: 4, area: 340, lote: 500,
    bairro: 'Vila Alta', cidade: 'Crato', endereco: 'Condomínio Serra Verde, rua 3, casa 18',
    lat: -7.2384, lng: -39.4021, dono: 'prop-02', corretor: 'm-dono',
    desc: 'Entregue este ano, em condomínio com portaria, quadra e pista de caminhada. Living integrado à área gourmet, piscina com prainha e cozinha com ilha central.',
    dest: ['Condomínio fechado', 'Piscina com prainha', 'Área gourmet', 'Casa nova'],
    pasta: 'ter-135', nfotos: 7, dias: 48, vis: 1817, destaque: true, exclusivo: 120,
  },
  {
    cod: 'TER-087', titulo: 'Apartamento de 3 quartos no Triângulo',
    tipo: 'apartamento', fin: 'venda', preco: 420000, cond: 640, iptu: 980,
    q: 3, su: 1, ban: 2, vg: 2, area: 98,
    bairro: 'Triângulo', cidade: 'Juazeiro do Norte', endereco: 'Av. Leão Sampaio, 1.190 — Torre B, 7º andar',
    lat: -7.2184, lng: -39.3112, dono: 'prop-03', corretor: 'm-dayane',
    desc: 'Sétimo andar, sol da manhã na sala e vista aberta para a Serra do Araripe. Elevador social e de serviço, portaria 24 horas e duas vagas cobertas na mesma fileira.',
    dest: ['Vista para o Araripe', 'Duas vagas cobertas', 'Portaria 24h', 'Andar alto'],
    pasta: 'ter-087', nfotos: 5, dias: 61, vis: 973, destaque: true,
  },
  {
    cod: 'TER-112', titulo: 'Chácara com nascente em Arajara',
    tipo: 'rural', fin: 'venda', preco: 640000, iptu: 720,
    q: 3, su: 1, ban: 3, vg: 4, area: 190, lote: 2000,
    bairro: 'Arajara', cidade: 'Barbalha', endereco: 'Estrada de Arajara, km 4',
    lat: -7.3541, lng: -39.4093, dono: 'prop-04', corretor: 'm-nivaldo',
    desc: 'Dois mil metros no pé da serra, com nascente própria e piscina de água corrente. Casa sede de três quartos, cozinha externa e galpão que hoje serve de garagem para quatro carros.',
    dest: ['Nascente própria', 'Piscina', 'Galpão', 'Clima de serra'],
    pasta: 'ter-112', nfotos: 6, dias: 77, vis: 1442, destaque: true,
  },
  {
    cod: 'TER-121', titulo: 'Terreno plano de 450 m² no Granjeiro',
    tipo: 'terreno', fin: 'venda', preco: 195000, iptu: 340,
    area: 450,
    bairro: 'Granjeiro', cidade: 'Crato', endereco: 'Loteamento Alto do Granjeiro, quadra 7, lote 12',
    lat: -7.2471, lng: -39.3984, dono: 'prop-05', corretor: 'm-elenir',
    desc: 'Lote 15 × 30, plano, com meio-fio e rede de água já na porta. Documentação em cartório, pronto para financiar a construção.',
    dest: ['15 × 30 metros', 'Plano', 'Escritura registrada', 'Água e energia na rua'],
    pasta: 'ter-121', nfotos: 3, dias: 19, vis: 508,
  },
  {
    cod: 'TER-056', titulo: 'Casa térrea de 3 quartos no Limoeiro',
    tipo: 'casa', fin: 'venda', preco: 385000, iptu: 760,
    q: 3, su: 1, ban: 2, vg: 2, area: 132, lote: 200,
    bairro: 'Limoeiro', cidade: 'Juazeiro do Norte', endereco: 'Rua Santa Luzia, 309',
    lat: -7.2093, lng: -39.3281, dono: 'prop-06', corretor: 'm-dayane',
    desc: 'Casa de família em rua tranquila, com garagem coberta para dois carros e quintal nos fundos já murado. Telhado revisado em 2024.',
    dest: ['Rua tranquila', 'Garagem coberta', 'Quintal murado', 'Telhado novo'],
    pasta: 'ter-056', nfotos: 5, dias: 132, vis: 604,
  },
  {
    cod: 'TER-149', titulo: 'Apartamento de 2 quartos nos Salesianos',
    tipo: 'apartamento', fin: 'venda', preco: 265000, cond: 420, iptu: 540,
    q: 2, ban: 1, vg: 1, area: 62,
    bairro: 'Salesianos', cidade: 'Juazeiro do Norte', endereco: 'Rua São Pedro, 88 — apto 203',
    lat: -7.2142, lng: -39.3198, dono: 'prop-07', corretor: 'm-elenir',
    desc: 'Primeiro imóvel típico: dois quartos, sala com varanda e cozinha com armários. Condomínio baixo, a quatro quadras da faculdade.',
    dest: ['Perto da faculdade', 'Condomínio baixo', 'Varanda', 'Armários na cozinha'],
    pasta: 'ter-149', nfotos: 4, dias: 27, vis: 712,
  },
  {
    cod: 'TER-033', titulo: 'Sobrado com piscina no Pirajá',
    tipo: 'casa', fin: 'venda', sit: 'reservado', preco: 735000, iptu: 1520,
    q: 4, su: 2, ban: 4, vg: 3, area: 245, lote: 320,
    bairro: 'Pirajá', cidade: 'Juazeiro do Norte', endereco: 'Rua Padre Anchieta, 674',
    lat: -7.2208, lng: -39.3246, dono: 'prop-08', corretor: 'm-nivaldo',
    desc: 'Sobrado com os quartos todos no andar de cima e a área social embaixo, aberta para a piscina. Churrasqueira de alvenaria e banheiro de apoio na área externa.',
    dest: ['Piscina', 'Churrasqueira', 'Quartos no andar de cima', 'Área social ampla'],
    pasta: 'ter-033', nfotos: 6, dias: 154, vis: 1103,
  },
  {
    cod: 'TER-158', titulo: 'Casa de 2 quartos no João Cabral',
    tipo: 'casa', fin: 'venda', preco: 215000, iptu: 480,
    q: 2, ban: 1, vg: 1, area: 88, lote: 160,
    bairro: 'João Cabral', cidade: 'Juazeiro do Norte', endereco: 'Rua Monsenhor Esmeraldo, 145',
    lat: -7.2251, lng: -39.3104, dono: 'prop-09', corretor: 'm-dayane',
    desc: 'Casa simples e inteira, sem reforma pendente. Dois quartos, cozinha com área de serviço coberta e vaga na frente.',
    dest: ['Pronta para morar', 'Área de serviço coberta', 'Sem reforma', 'Documentação em dia'],
    pasta: 'ter-158', nfotos: 4, dias: 11, vis: 388,
  },
  {
    cod: 'TER-071', titulo: 'Terreno comercial de 1.000 m² na Padre Cícero',
    tipo: 'terreno', fin: 'venda', preco: 980000, iptu: 2400,
    area: 1000,
    bairro: 'São José', cidade: 'Juazeiro do Norte', endereco: 'Av. Padre Cícero, 3.210',
    lat: -7.2312, lng: -39.3172, dono: 'prop-10', corretor: 'm-dono',
    desc: 'Vinte metros de frente para a avenida mais movimentada da cidade. Hoje está limpo e murado; o entorno é todo comércio e serviço.',
    dest: ['20 m de frente', 'Avenida principal', 'Murado', 'Zona comercial'],
    pasta: 'ter-071', nfotos: 3, dias: 203, vis: 866,
  },
  {
    cod: 'TER-162', titulo: 'Apartamento alto no Centro de Juazeiro',
    tipo: 'apartamento', fin: 'venda', preco: 340000, cond: 580, iptu: 760,
    q: 3, su: 1, ban: 2, vg: 1, area: 84,
    bairro: 'Centro', cidade: 'Juazeiro do Norte', endereco: 'Rua São Pedro, 540 — apto 1102',
    lat: -7.2129, lng: -39.3151, dono: 'prop-11', corretor: 'm-elenir',
    desc: 'Décimo primeiro andar, o mais alto do prédio. Vento o dia inteiro e vista para a Serra. Reformado em 2025, com piso novo e cozinha planejada.',
    dest: ['Último andar', 'Reformado em 2025', 'Cozinha planejada', 'Vista livre'],
    pasta: 'ter-162', nfotos: 5, dias: 6, vis: 294,
  },
  {
    cod: 'TER-098', titulo: 'Casa com dois pavimentos no Horto',
    tipo: 'casa', fin: 'venda', preco: 560000, iptu: 1180,
    q: 3, su: 2, ban: 3, vg: 2, area: 198, lote: 250,
    bairro: 'Horto', cidade: 'Juazeiro do Norte', endereco: 'Rua do Horto, 1.027',
    lat: -7.2402, lng: -39.3388, dono: 'prop-12', corretor: 'm-nivaldo',
    desc: 'Subindo o Horto, com varanda no segundo andar de onde se vê a cidade inteira à noite. Terreno em aclive aproveitado com garagem embaixo.',
    dest: ['Vista da cidade', 'Varanda no alto', 'Garagem embaixo', 'Rua calçada'],
    pasta: 'ter-098', nfotos: 6, dias: 88, vis: 751,
  },

  /* ---------- Crato · venda ---------- */
  {
    cod: 'TER-065', titulo: 'Casa de tijolo aparente no Seminário',
    tipo: 'casa', fin: 'venda', preco: 475000, iptu: 940,
    q: 3, su: 1, ban: 3, vg: 2, area: 165, lote: 300,
    bairro: 'Seminário', cidade: 'Crato', endereco: 'Rua Padre Ibiapina, 240',
    lat: -7.2287, lng: -39.4134, dono: 'prop-13', corretor: 'm-dayane',
    desc: 'Casa dos anos 80 bem conservada, com janelão na sala e um pé de manga no quintal que dá sombra na área de trás a tarde toda.',
    dest: ['Quintal com sombra', 'Tijolo aparente', 'Rua arborizada', 'Bem conservada'],
    pasta: 'ter-065', nfotos: 5, dias: 143, vis: 659,
  },
  {
    cod: 'TER-127', titulo: 'Casa de campo em Batateiras',
    tipo: 'rural', fin: 'venda', preco: 820000, iptu: 860,
    q: 4, su: 2, ban: 4, vg: 6, area: 240, lote: 5000,
    bairro: 'Batateiras', cidade: 'Crato', endereco: 'Estrada de Batateiras, s/n',
    lat: -7.2613, lng: -39.4287, dono: 'prop-14', corretor: 'm-dono',
    desc: 'Meio hectare com pomar formado, poço e casa de quatro quartos. Varanda de 18 metros voltada para a serra, que é onde a casa acontece.',
    dest: ['Meio hectare', 'Pomar formado', 'Poço', 'Varanda de 18 m'],
    pasta: 'ter-127', nfotos: 7, dias: 36, vis: 1198, destaque: true, exclusivo: 54,
  },
  {
    cod: 'TER-084', titulo: 'Apartamento de 2 quartos no Pimenta',
    tipo: 'apartamento', fin: 'venda', preco: 238000, cond: 390, iptu: 460,
    q: 2, ban: 1, vg: 1, area: 58,
    bairro: 'Pimenta', cidade: 'Crato', endereco: 'Rua Coronel Antônio Luís, 820 — apto 304',
    lat: -7.2319, lng: -39.4162, dono: 'prop-15', corretor: 'm-elenir',
    desc: 'Terceiro andar com sacada, perto da URCA. Prédio pequeno, de oito apartamentos, sem elevador e com condomínio que cabe no bolso.',
    dest: ['Perto da URCA', 'Prédio pequeno', 'Sacada', 'Condomínio baixo'],
    pasta: 'ter-084', nfotos: 4, dias: 54, vis: 437,
  },
  {
    cod: 'TER-140', titulo: 'Terreno em aclive no Muriti',
    tipo: 'terreno', fin: 'venda', preco: 148000, iptu: 280,
    area: 360,
    bairro: 'Muriti', cidade: 'Crato', endereco: 'Rua Padre Cícero, quadra 11, lote 4',
    lat: -7.2402, lng: -39.4221, dono: 'prop-16', corretor: 'm-dayane',
    desc: 'Lote de 12 × 30 em aclive leve, que resolve bem com garagem na frente e a casa atrás. Rua calçada e iluminada.',
    dest: ['12 × 30 metros', 'Rua calçada', 'Aclive leve', 'Escritura pronta'],
    pasta: 'ter-140', nfotos: 3, dias: 71, vis: 325,
  },
  {
    cod: 'TER-091', titulo: 'Casa com edícula em São Miguel',
    tipo: 'casa', fin: 'venda', sit: 'vendido', preco: 395000, iptu: 820,
    q: 3, su: 1, ban: 2, vg: 2, area: 150, lote: 280,
    bairro: 'São Miguel', cidade: 'Crato', endereco: 'Rua Dom Quintino, 455',
    lat: -7.2356, lng: -39.4055, dono: 'prop-17', corretor: 'm-nivaldo',
    desc: 'Casa principal de três quartos e uma edícula nos fundos com quarto, banheiro e cozinha — serve para renda ou para quem mora com a mãe.',
    dest: ['Edícula nos fundos', 'Duas entradas', 'Quintal grande', 'Renda extra'],
    pasta: 'ter-091', nfotos: 5, dias: 226, vis: 980,
  },

  /* ---------- Barbalha · venda ---------- */
  {
    cod: 'TER-118', titulo: 'Casa colonial no Centro de Barbalha',
    tipo: 'casa', fin: 'venda', preco: 690000, iptu: 1340,
    q: 4, su: 1, ban: 3, vg: 2, area: 260, lote: 600,
    bairro: 'Centro', cidade: 'Barbalha', endereco: 'Rua Princesa Isabel, 90',
    lat: -7.3081, lng: -39.3024, dono: 'prop-18', corretor: 'm-dono',
    desc: 'Casa antiga de pé-direito alto a uma quadra da praça, com quintal de 600 metros e piso original em boa parte dos cômodos. Pede carinho, devolve charme.',
    dest: ['Pé-direito alto', 'Quintal de 600 m²', 'Uma quadra da praça', 'Piso original'],
    pasta: 'ter-118', nfotos: 6, dias: 112, vis: 824,
  },
  {
    cod: 'TER-153', titulo: 'Casa nova no Alto da Alegria',
    tipo: 'casa', fin: 'venda', preco: 448000, iptu: 900,
    q: 3, su: 2, ban: 3, vg: 2, area: 142, lote: 220,
    bairro: 'Alto da Alegria', cidade: 'Barbalha', endereco: 'Rua Josefa Alencar, 77',
    lat: -7.3134, lng: -39.2981, dono: 'prop-19', corretor: 'm-elenir',
    desc: 'Entregue em novembro, nunca morada. Duas suítes, cozinha americana e área de serviço separada. Rua nova, toda calçada.',
    dest: ['Nunca morada', 'Duas suítes', 'Cozinha americana', 'Rua nova'],
    pasta: 'ter-153', nfotos: 5, dias: 15, vis: 561, destaque: true,
  },
  {
    cod: 'TER-106', titulo: 'Sítio com açude nas Malvas',
    tipo: 'rural', fin: 'venda', preco: 1900000, iptu: 1600,
    q: 5, su: 3, ban: 5, vg: 8, area: 380, lote: 30000,
    bairro: 'Malvas', cidade: 'Barbalha', endereco: 'Estrada das Malvas, km 7',
    lat: -7.3402, lng: -39.3310, dono: 'prop-20', corretor: 'm-dono',
    desc: 'Três hectares com açude, curral e casa sede de cinco quartos. Área de lazer com salão, forno a lenha e campo de futebol.',
    dest: ['Três hectares', 'Açude', 'Campo de futebol', 'Forno a lenha'],
    pasta: 'ter-106', nfotos: 8, dias: 168, vis: 2041, destaque: true, exclusivo: 42,
  },
  {
    cod: 'TER-145', titulo: 'Terreno de 800 m² na Cirolândia',
    tipo: 'terreno', fin: 'venda', preco: 265000, iptu: 420,
    area: 800,
    bairro: 'Cirolândia', cidade: 'Barbalha', endereco: 'Rua Sete de Setembro, quadra 2, lote 9',
    lat: -7.3195, lng: -39.3088, dono: 'prop-21', corretor: 'm-dayane',
    desc: 'Vinte metros de frente por quarenta de fundo, plano e limpo. Dá para duas casas ou uma casa com quadra.',
    dest: ['20 × 40 metros', 'Plano', 'Dá duas casas', 'Água e esgoto'],
    pasta: 'ter-145', nfotos: 3, dias: 93, vis: 298,
  },

  /* ---------- Aluguel ---------- */
  {
    cod: 'TER-063', titulo: 'Casa térrea a duas quadras do Seminário',
    tipo: 'casa', fin: 'aluguel', sit: 'alugado', preco: 2400, iptu: 620,
    q: 3, su: 1, ban: 2, vg: 2, area: 140, lote: 240,
    bairro: 'Seminário', cidade: 'Crato', endereco: 'Rua Padre Ibiapina, 87',
    lat: -7.2294, lng: -39.4131, dono: 'prop-22', corretor: 'm-dayane',
    desc: 'Casa de rua arborizada, com quintal nos fundos que já tem cajueiro e área coberta para churrasqueira. Cozinha reformada em 2023. Aceita pet de porte médio.',
    dest: ['Quintal com cajueiro', 'Aceita pet', 'Rua arborizada', 'Cozinha reformada'],
    pasta: 'ter-063', nfotos: 5, dias: 390, vis: 741,
  },
  {
    cod: 'TER-045', titulo: 'Apartamento de 2 quartos no centro de Barbalha',
    tipo: 'apartamento', fin: 'aluguel', sit: 'alugado', preco: 1650, cond: 380, iptu: 390,
    q: 2, ban: 1, vg: 1, area: 66,
    bairro: 'Centro', cidade: 'Barbalha', endereco: 'Rua Princesa Isabel, 233 — apto 402',
    lat: -7.3092, lng: -39.3018, dono: 'prop-23', corretor: 'm-elenir',
    desc: 'A três minutos a pé da praça e do Hospital São Vicente. Mobiliado com armários na cozinha e nos dois quartos. Bom para quem faz plantão.',
    dest: ['Perto do hospital', 'Armários embutidos', 'Elevador', 'Condomínio baixo'],
    pasta: 'ter-045', nfotos: 4, dias: 420, vis: 662,
  },
  {
    cod: 'TER-078', titulo: 'Sala comercial na Av. Padre Cícero',
    tipo: 'comercial', fin: 'aluguel', sit: 'alugado', preco: 3200, cond: 520, iptu: 880,
    ban: 2, vg: 2, area: 85,
    bairro: 'São José', cidade: 'Juazeiro do Norte', endereco: 'Av. Padre Cícero, 2.455 — sala 304',
    lat: -7.2291, lng: -39.3164, dono: 'prop-24', corretor: 'm-dono',
    desc: 'Sala de esquina no terceiro andar, com fachada de vidro para a avenida. Ar-condicionado instalado, ponto de rede em todas as estações e dois banheiros.',
    dest: ['Fachada para a avenida', 'Ar-condicionado', 'Cabeamento pronto', 'Estacionamento'],
    pasta: 'ter-078', nfotos: 4, dias: 365, vis: 389,
  },
  {
    cod: 'TER-096', titulo: 'Casa de 3 quartos nos Franciscanos',
    tipo: 'casa', fin: 'aluguel', sit: 'alugado', preco: 1900, iptu: 540,
    q: 3, ban: 2, vg: 1, area: 110, lote: 180,
    bairro: 'Franciscanos', cidade: 'Juazeiro do Norte', endereco: 'Rua Santo Antônio, 318',
    lat: -7.2168, lng: -39.3226, dono: 'prop-25', corretor: 'm-nivaldo',
    desc: 'Três quartos, sala e cozinha em casa de rua, com garagem na frente e área de serviço coberta nos fundos. Pintura refeita entre um inquilino e outro.',
    dest: ['Garagem coberta', 'Pintura nova', 'Perto do colégio', 'Sem condomínio'],
    pasta: 'ter-096', nfotos: 4, dias: 300, vis: 522,
  },
  {
    cod: 'TER-131', titulo: 'Apartamento mobiliado no Triângulo',
    tipo: 'apartamento', fin: 'aluguel', sit: 'alugado', preco: 2100, cond: 560, iptu: 420,
    q: 2, su: 1, ban: 2, vg: 1, area: 72,
    bairro: 'Triângulo', cidade: 'Juazeiro do Norte', endereco: 'Rua Padre Cícero, 1.022 — apto 801',
    lat: -7.2176, lng: -39.3128, dono: 'prop-26', corretor: 'm-dayane',
    desc: 'Mobiliado inteiro, do sofá à geladeira. Oitavo andar com varanda e sol da tarde. Procurado por médico e professor que passam a semana na cidade.',
    dest: ['Mobiliado', 'Varanda', 'Portaria 24h', 'Academia no prédio'],
    pasta: 'ter-131', nfotos: 5, dias: 280, vis: 893,
  },
  {
    cod: 'TER-167', titulo: 'Casa para alugar no Antônio Vieira',
    tipo: 'casa', fin: 'aluguel', preco: 1500, iptu: 410,
    q: 2, ban: 1, vg: 1, area: 76, lote: 150,
    bairro: 'Antônio Vieira', cidade: 'Juazeiro do Norte', endereco: 'Rua Belém, 44',
    lat: -7.2235, lng: -39.3285, dono: 'prop-27', corretor: 'm-elenir',
    desc: 'Dois quartos, sala, cozinha e um quintalzinho nos fundos. Casa de rua, sem condomínio, com portão e garagem para um carro.',
    dest: ['Sem condomínio', 'Quintal nos fundos', 'Garagem', 'Pronta para entrar'],
    pasta: 'ter-167', nfotos: 4, dias: 9, vis: 418,
  },
  {
    cod: 'TER-172', titulo: 'Ponto comercial no Centro do Crato',
    tipo: 'comercial', fin: 'aluguel', preco: 2800, iptu: 760,
    ban: 1, vg: 0, area: 64,
    bairro: 'Centro', cidade: 'Crato', endereco: 'Rua Bárbara de Alencar, 311',
    lat: -7.2331, lng: -39.4095, dono: 'prop-28', corretor: 'm-dono',
    desc: 'Loja de rua com vitrine de seis metros na calçada mais movimentada do centro. Mezanino para estoque e banheiro nos fundos.',
    dest: ['Vitrine de 6 m', 'Mezanino', 'Rua movimentada', 'Banheiro nos fundos'],
    pasta: 'ter-172', nfotos: 4, dias: 22, vis: 356, destaque: true,
  },
  {
    cod: 'TER-159', titulo: 'Kitnet mobiliada perto da faculdade',
    tipo: 'apartamento', fin: 'aluguel', sit: 'alugado', preco: 850, cond: 180, iptu: 160,
    q: 1, ban: 1, vg: 0, area: 28,
    bairro: 'Salesianos', cidade: 'Juazeiro do Norte', endereco: 'Rua São Pedro, 120 — bloco C, 12',
    lat: -7.2149, lng: -39.3204, dono: 'prop-29', corretor: 'm-elenir',
    desc: 'Quarto, cozinha e banheiro, mobiliado, com internet inclusa no condomínio. Duas quadras da faculdade — aluga antes de desocupar.',
    dest: ['Mobiliada', 'Internet inclusa', 'Duas quadras da faculdade', 'Entrada independente'],
    pasta: 'ter-159', nfotos: 3, dias: 240, vis: 1067,
  },
  {
    cod: 'TER-128', titulo: 'Casa com três quartos em Batateiras',
    tipo: 'casa', fin: 'aluguel', sit: 'alugado', preco: 2200, iptu: 580,
    q: 3, su: 1, ban: 2, vg: 3, area: 155, lote: 400,
    bairro: 'Batateiras', cidade: 'Crato', endereco: 'Rua das Acácias, 61',
    lat: -7.2588, lng: -39.4241, dono: 'prop-30', corretor: 'm-nivaldo',
    desc: 'Casa de esquina com terreno de 400 metros, varanda na frente e garagem para três carros. Bairro de rua larga, bom para quem tem criança.',
    dest: ['Terreno de 400 m²', 'Varanda', 'Três vagas', 'Rua larga'],
    pasta: 'ter-128', nfotos: 5, dias: 330, vis: 611,
  },
  {
    cod: 'TER-175', titulo: 'Galpão de 300 m² na Betolândia',
    tipo: 'comercial', fin: 'aluguel', preco: 4500, iptu: 1240,
    ban: 2, vg: 6, area: 300, lote: 600,
    bairro: 'Betolândia', cidade: 'Juazeiro do Norte', endereco: 'Rua da Indústria, 540',
    lat: -7.2408, lng: -39.2986, dono: 'prop-24', corretor: 'm-dono',
    desc: 'Galpão com pé-direito de sete metros, portão de rolo para caminhão e escritório de alvenaria na frente. Pátio de manobra para seis veículos.',
    dest: ['Pé-direito de 7 m', 'Portão para caminhão', 'Escritório', 'Pátio de manobra'],
    pasta: 'ter-175', nfotos: 4, dias: 4, vis: 173,
  },
  {
    cod: 'TER-137', titulo: 'Apartamento de 3 quartos no Pimenta',
    tipo: 'apartamento', fin: 'aluguel', sit: 'alugado', preco: 1750, cond: 430, iptu: 380,
    q: 3, ban: 2, vg: 1, area: 78,
    bairro: 'Pimenta', cidade: 'Crato', endereco: 'Av. Perimetral, 1.405 — apto 502',
    lat: -7.2327, lng: -39.4188, dono: 'prop-15', corretor: 'm-dayane',
    desc: 'Quinto andar com elevador, três quartos e sacada que pega o vento da serra. Prédio com portaria e salão de festa.',
    dest: ['Vento da serra', 'Elevador', 'Salão de festa', 'Portaria'],
    pasta: 'ter-137', nfotos: 4, dias: 210, vis: 487,
  },
  {
    cod: 'TER-180', titulo: 'Casa de dois quartos nas Malvas',
    tipo: 'casa', fin: 'aluguel', preco: 1300, iptu: 340,
    q: 2, ban: 1, vg: 2, area: 82, lote: 300,
    bairro: 'Malvas', cidade: 'Barbalha', endereco: 'Rua do Cruzeiro, 128',
    lat: -7.3351, lng: -39.3272, dono: 'prop-20', corretor: 'm-elenir',
    desc: 'Casa simples em terreno grande, com pé de fruta e espaço para horta. Clima fresco o ano inteiro por conta da serra.',
    dest: ['Terreno de 300 m²', 'Clima fresco', 'Espaço para horta', 'Duas vagas'],
    pasta: 'ter-180', nfotos: 4, dias: 31, vis: 262,
  },

  /* ---------- Mais carteira ---------- */
  {
    cod: 'TER-110', titulo: 'Apartamento de 2 quartos no Romeirão',
    tipo: 'apartamento', fin: 'venda', preco: 198000, cond: 350, iptu: 420,
    q: 2, ban: 1, vg: 1, area: 54,
    bairro: 'Romeirão', cidade: 'Juazeiro do Norte', endereco: 'Rua São Francisco, 712 — apto 105',
    lat: -7.2275, lng: -39.3089, dono: 'prop-11', corretor: 'm-dayane',
    desc: 'Térreo com quintalzinho privativo, o que é raro no prédio. Dois quartos, sala e cozinha, tudo com piso frio e janela grande.',
    dest: ['Térreo com quintal', 'Janelas grandes', 'Condomínio baixo', 'Perto do comércio'],
    pasta: 'ter-110', nfotos: 4, dias: 64, vis: 509,
  },
  {
    cod: 'TER-142', titulo: 'Casa em rua fechada no Tiradentes',
    tipo: 'casa', fin: 'venda', preco: 525000, iptu: 1020,
    q: 3, su: 2, ban: 3, vg: 2, area: 175, lote: 260,
    bairro: 'Tiradentes', cidade: 'Juazeiro do Norte', endereco: 'Travessa das Oliveiras, 23',
    lat: -7.2213, lng: -39.3348, dono: 'prop-12', corretor: 'm-nivaldo',
    desc: 'Rua sem saída com oito casas, portão único e criança brincando na frente. Duas suítes e um escritório que já foi o terceiro quarto.',
    dest: ['Rua sem saída', 'Duas suítes', 'Escritório', 'Vizinhança conhecida'],
    pasta: 'ter-142', nfotos: 5, dias: 41, vis: 688,
  },
  {
    cod: 'TER-119', titulo: 'Terreno de esquina em Gisélia Pinheiro',
    tipo: 'terreno', fin: 'venda', preco: 112000, iptu: 220,
    area: 250,
    bairro: 'Gisélia Pinheiro', cidade: 'Crato', endereco: 'Rua 12, quadra C, lote 1',
    lat: -7.2447, lng: -39.4157, dono: 'prop-16', corretor: 'm-elenir',
    desc: 'Esquina de 10 × 25 em loteamento consolidado, com casa dos dois lados. Energia e água na calçada, pronto para puxar.',
    dest: ['Esquina', '10 × 25 metros', 'Loteamento consolidado', 'Pronto para construir'],
    pasta: 'ter-119', nfotos: 3, dias: 128, vis: 241,
  },
  {
    cod: 'TER-151', titulo: 'Casa com piscina na Bela Vista',
    tipo: 'casa', fin: 'venda', sit: 'vendido', preco: 615000, iptu: 1240,
    q: 3, su: 2, ban: 4, vg: 3, area: 205, lote: 380,
    bairro: 'Bela Vista', cidade: 'Barbalha', endereco: 'Rua das Palmeiras, 15',
    lat: -7.3127, lng: -39.3055, dono: 'prop-19', corretor: 'm-dayane',
    desc: 'Piscina de alvenaria com deck de madeira, área gourmet coberta e três vagas. A casa toda num piso só, sem escada.',
    dest: ['Piscina com deck', 'Tudo num piso', 'Área gourmet', 'Três vagas'],
    pasta: 'ter-151', nfotos: 6, dias: 186, vis: 1142,
  },
  {
    cod: 'TER-164', titulo: 'Sala comercial no Centro de Juazeiro',
    tipo: 'comercial', fin: 'venda', preco: 290000, cond: 460, iptu: 680,
    ban: 1, vg: 1, area: 48,
    bairro: 'Centro', cidade: 'Juazeiro do Norte', endereco: 'Rua São José, 155 — sala 602',
    lat: -7.2117, lng: -39.3143, dono: 'prop-10', corretor: 'm-dono',
    desc: 'Sala pronta para consultório ou escritório, com divisória de vidro já instalada e ar-condicionado. Prédio com elevador e garagem rotativa.',
    dest: ['Pronta para consultório', 'Divisória de vidro', 'Elevador', 'Garagem no prédio'],
    pasta: 'ter-164', nfotos: 3, dias: 58, vis: 334,
  },
  {
    cod: 'TER-176', titulo: 'Casa de 4 quartos no Centro do Crato',
    tipo: 'casa', fin: 'venda', preco: 580000, iptu: 1160,
    q: 4, su: 1, ban: 3, vg: 2, area: 210, lote: 350,
    bairro: 'Centro', cidade: 'Crato', endereco: 'Rua São Luís, 402',
    lat: -7.2338, lng: -39.4108, dono: 'prop-13', corretor: 'm-nivaldo',
    desc: 'Casa grande a três quadras da praça, com quatro quartos e um salão nos fundos que já serviu de escritório. Boa para família grande ou uso misto.',
    dest: ['Quatro quartos', 'Salão nos fundos', 'Perto da praça', 'Uso misto'],
    pasta: 'ter-176', nfotos: 5, dias: 17, vis: 402,
  },
  {
    cod: 'TER-183', titulo: 'Terreno de 1.200 m² em Arajara',
    tipo: 'terreno', fin: 'venda', preco: 320000, iptu: 380,
    area: 1200,
    bairro: 'Arajara', cidade: 'Barbalha', endereco: 'Estrada de Arajara, km 6, lote 3',
    lat: -7.3576, lng: -39.4121, dono: 'prop-04', corretor: 'm-dono',
    desc: 'Lote de serra com árvore nativa em pé e água encanada da adutora. Vizinho de chácara, ar fresco e silêncio.',
    dest: ['1.200 m²', 'Árvore nativa', 'Água encanada', 'Clima de serra'],
    pasta: 'ter-183', nfotos: 3, dias: 2, vis: 97,
  },
  {
    cod: 'TER-188', titulo: 'Apartamento garden no Lagoa Seca',
    tipo: 'apartamento', fin: 'venda', preco: 465000, cond: 720, iptu: 980,
    q: 3, su: 1, ban: 3, vg: 2, area: 104,
    bairro: 'Lagoa Seca', cidade: 'Juazeiro do Norte', endereco: 'Av. Leão Sampaio, 2.330 — apto 101',
    lat: -7.1996, lng: -39.3297, dono: 'prop-03', corretor: 'm-elenir',
    desc: 'Térreo com 40 metros de área privativa descoberta, que a maioria usa como quintal com churrasqueira. Três quartos e duas vagas.',
    dest: ['Área privativa de 40 m²', 'Churrasqueira própria', 'Duas vagas', 'Condomínio com piscina'],
    pasta: 'ter-188', nfotos: 5, dias: 1, vis: 58, destaque: true,
  },
  {
    cod: 'TER-193', titulo: 'Casa para reforma no Centro de Juazeiro',
    tipo: 'casa', fin: 'venda', sit: 'pausado', preco: 295000, iptu: 740,
    q: 3, ban: 2, vg: 1, area: 160, lote: 300,
    bairro: 'Centro', cidade: 'Juazeiro do Norte', endereco: 'Rua do Cruzeiro, 221',
    lat: -7.2105, lng: -39.3167, dono: 'prop-09', corretor: 'm-dayane',
    desc: 'Casa antiga com estrutura boa e tudo mais para refazer. Preço de terreno numa quadra em que terreno não aparece mais.',
    dest: ['Preço de terreno', 'Estrutura boa', 'Quadra valorizada', 'Projeto aprovado'],
    pasta: 'ter-193', nfotos: 4, dias: 149, vis: 471,
  },
]

/* ------------------------------------------------------------------ *
 *  Histórico: o que já saiu da vitrine
 * ------------------------------------------------------------------ *
 *
 * Uma corretora com um ano de casa tem imóvel vendido na lista. Eles não
 * aparecem no site, mas sustentam o financeiro (comissão mês a mês) e o
 * filtro "Vendidos" do painel. São resumidos de propósito: ninguém abre a
 * ficha de um imóvel que já saiu.
 */

const HISTORICO: Array<[string, string, TipoImovel, number, string, string, string, string, number]> = [
  ['TER-012', 'Casa de 3 quartos no Pirajá', 'casa', 352000, 'Pirajá', 'Juazeiro do Norte', 'prop-08', 'm-nivaldo', 398],
  ['TER-018', 'Apartamento de 2 quartos no Centro', 'apartamento', 228000, 'Centro', 'Juazeiro do Norte', 'prop-11', 'm-dayane', 371],
  ['TER-021', 'Terreno de 300 m² no Muriti', 'terreno', 126000, 'Muriti', 'Crato', 'prop-16', 'm-elenir', 344],
  ['TER-027', 'Casa com quintal no Seminário', 'casa', 418000, 'Seminário', 'Crato', 'prop-13', 'm-dayane', 312],
  ['TER-031', 'Sala comercial no Triângulo', 'comercial', 275000, 'Triângulo', 'Juazeiro do Norte', 'prop-24', 'm-dono', 286],
  ['TER-038', 'Casa térrea no Limoeiro', 'casa', 368000, 'Limoeiro', 'Juazeiro do Norte', 'prop-06', 'm-nivaldo', 254],
  ['TER-042', 'Chácara em Arajara', 'rural', 585000, 'Arajara', 'Barbalha', 'prop-04', 'm-dono', 221],
  ['TER-049', 'Apartamento garden no Lagoa Seca', 'apartamento', 442000, 'Lagoa Seca', 'Juazeiro do Norte', 'prop-03', 'm-elenir', 190],
  ['TER-054', 'Casa de esquina no Tiradentes', 'casa', 496000, 'Tiradentes', 'Juazeiro do Norte', 'prop-12', 'm-nivaldo', 158],
  ['TER-061', 'Terreno de 500 m² no Granjeiro', 'terreno', 208000, 'Granjeiro', 'Crato', 'prop-05', 'm-dayane', 127],
  ['TER-068', 'Casa nova em Barbalha', 'casa', 405000, 'Alto da Alegria', 'Barbalha', 'prop-19', 'm-elenir', 96],
  ['TER-075', 'Apartamento no Pimenta', 'apartamento', 246000, 'Pimenta', 'Crato', 'prop-15', 'm-dayane', 44],
]

const COORDENADA: Record<string, [number, number]> = {
  'Juazeiro do Norte': [-7.2131, -39.3153],
  Crato: [-7.2339, -39.4095],
  Barbalha: [-7.3089, -39.3022],
}

const IMOVEIS_VENDIDOS: Imovel[] = HISTORICO.map(
  ([cod, titulo, tipo, preco, bairro, cidade, dono, corretor, dias], n) => {
    const [lat, lng] = COORDENADA[cidade]
    return {
      id: cod.toLowerCase(),
      codigo: cod,
      titulo,
      tipo,
      finalidade: 'venda' as const,
      situacao: 'vendido' as const,
      preco,
      condominio: 0,
      iptu: 0,
      quartos: tipo === 'casa' ? 3 : tipo === 'apartamento' ? 2 : 0,
      suites: tipo === 'casa' ? 1 : 0,
      banheiros: tipo === 'terreno' ? 0 : 2,
      vagas: tipo === 'terreno' ? 0 : 2,
      area: tipo === 'terreno' ? 300 : 120,
      areaTerreno: tipo === 'terreno' ? 300 : 200,
      bairro,
      cidade,
      endereco: `${bairro}, ${cidade}`,
      lat: lat + (n % 5) * 0.004 - 0.008,
      lng: lng + (n % 4) * 0.005 - 0.008,
      descricao: 'Imóvel já vendido. A ficha fica guardada para o histórico de comissão.',
      destaques: [],
      fotos: fotosDe(cod.toLowerCase(), 1, tipo, n + 7),
      proprietarioId: dono,
      corretorId: corretor,
      destaque: false,
      exclusivoAte: null,
      visualizacoes: 200 + n * 37,
      criadoEm: somarDias(HOJE, -dias - 70),
      ativo: true,
    }
  },
)

export const IMOVEIS: Imovel[] = [...ENTRADAS.map(im), ...IMOVEIS_VENDIDOS]

/** Quando cada imóvel do histórico foi vendido — o financeiro precisa disso. */
export const VENDIDOS_EM: Record<string, string> = Object.fromEntries(
  HISTORICO.map(([cod, , , , , , , , dias]) => [cod.toLowerCase(), somarDias(HOJE, -dias)]),
)
