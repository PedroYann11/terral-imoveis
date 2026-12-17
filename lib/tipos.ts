/**
 * O vocabulário do sistema. Nada aqui sabe de tela, de banco ou de React.
 *
 * Quando o Supabase entrar, estes tipos são o contrato: as tabelas nascem
 * daqui, não o contrário.
 */

/* ------------------------------------------------------------------ *
 *  Equipe e acesso
 * ------------------------------------------------------------------ */

/**
 * Três níveis, decididos com o cliente:
 *  - `dono`         vê tudo, inclusive dinheiro;
 *  - `corretor`     vê só a carteira dele e os clientes dele;
 *  - `atendimento`  recepção: marca visita e cadastra interessado, sem dinheiro.
 */
export type Nivel = 'dono' | 'corretor' | 'atendimento'

export type Membro = {
  id: string
  nome: string
  nivel: Nivel
  /** Só corretor tem CRECI. O dono normalmente também é corretor. */
  creci: string
  telefone: string
  email: string
  /** Cor da etiqueta do corretor nas listas e no funil. */
  cor: string
  entrouEm: string
  ativo: boolean
}

/* ------------------------------------------------------------------ *
 *  Imóvel
 * ------------------------------------------------------------------ */

export type Finalidade = 'venda' | 'aluguel'

export type TipoImovel = 'casa' | 'apartamento' | 'terreno' | 'comercial' | 'rural'

/**
 * Situação é diferente de `ativo`. `ativo: false` é remoção suave (some de
 * tudo). Situação é o estado comercial de um imóvel que continua na carteira.
 */
export type SituacaoImovel =
  | 'disponivel'
  | 'reservado'
  | 'vendido'
  | 'alugado'
  /** Fora do ar por decisão do dono (reforma, proprietário sumiu, foto ruim). */
  | 'pausado'

export type Imovel = {
  id: string
  /** O número que o corretor fala no telefone: TER-104. */
  codigo: string
  titulo: string
  tipo: TipoImovel
  finalidade: Finalidade
  situacao: SituacaoImovel

  /** Venda: preço de venda. Aluguel: valor mensal. */
  preco: number
  condominio: number
  iptu: number

  quartos: number
  suites: number
  banheiros: number
  vagas: number
  /** Área construída, em m². Em terreno, repete a área do lote. */
  area: number
  areaTerreno: number

  bairro: string
  cidade: string
  endereco: string
  lat: number
  lng: number

  descricao: string
  destaques: string[]
  /** Caminhos em /public/fotos. A primeira é a capa. */
  fotos: string[]

  proprietarioId: string
  /** Corretor responsável. É por aqui que o nível `corretor` enxerga. */
  corretorId: string

  /** Aparece no topo do site. O dono liga e desliga. */
  destaque: boolean
  /** Contrato de exclusividade com o proprietário (AAAA-MM-DD). */
  exclusivoAte: string | null

  visualizacoes: number
  criadoEm: string
  ativo: boolean
}

/* ------------------------------------------------------------------ *
 *  Pessoas
 * ------------------------------------------------------------------ */

/** A mesma pessoa pode ser proprietária de um imóvel e inquilina de outro. */
export type PapelPessoa = 'proprietario' | 'interessado' | 'inquilino'

export type Pessoa = {
  id: string
  nome: string
  telefone: string
  /** Segundo número: onde há mensagem pronta, vira um botão por número. */
  telefone2: string
  email: string
  /** Sempre fictício na demonstração: começa em 000. */
  documento: string
  papeis: PapelPessoa[]
  cidade: string
  observacao: string
  /** Quem atende essa pessoa. Vazio = ninguém assumiu ainda. */
  corretorId: string
  /** Como chegou até a corretora. */
  origem: 'site' | 'whatsapp' | 'indicacao' | 'placa' | 'balcao' | 'portal'
  criadoEm: string
  ativo: boolean
}

/* ------------------------------------------------------------------ *
 *  Visita
 * ------------------------------------------------------------------ */

export type StatusVisita = 'marcada' | 'confirmada' | 'realizada' | 'cancelada' | 'faltou'

export type Visita = {
  id: string
  imovelId: string
  pessoaId: string
  corretorId: string
  /** AAAA-MM-DD */
  data: string
  /** HH:MM */
  hora: string
  canal: 'site' | 'whatsapp' | 'telefone' | 'balcao'
  observacao: string
  status: StatusVisita
  criadoEm: string
}

/* ------------------------------------------------------------------ *
 *  Negócio de venda (o funil)
 * ------------------------------------------------------------------ */

export type EtapaNegocio =
  | 'interesse'
  | 'visita'
  | 'proposta'
  | 'documentacao'
  | 'fechado'
  | 'perdido'

export const ETAPAS: EtapaNegocio[] = [
  'interesse',
  'visita',
  'proposta',
  'documentacao',
  'fechado',
  'perdido',
]

export type Negocio = {
  id: string
  imovelId: string
  /** O comprador. */
  pessoaId: string
  corretorId: string
  etapa: EtapaNegocio
  /** Última proposta na mesa. 0 enquanto ninguém propôs. */
  valorProposta: number
  /** Preenchido só quando a etapa vira `fechado`. */
  valorFechado: number
  /** % sobre o valor fechado que fica com a corretora. */
  comissaoPercentual: number
  /** % da comissão que vai para o corretor (o resto fica com a casa). */
  divisaoCorretorPercentual: number
  motivoPerda: string
  observacao: string
  abertoEm: string
  fechadoEm: string | null
  ativo: boolean
}

/* ------------------------------------------------------------------ *
 *  Locação
 * ------------------------------------------------------------------ */

export type StatusContrato = 'ativo' | 'em-aviso' | 'encerrado'

export type Contrato = {
  id: string
  imovelId: string
  inquilinoId: string
  proprietarioId: string
  corretorId: string
  aluguel: number
  /** % do aluguel que fica com a corretora todo mês. */
  taxaAdministracao: number
  /** Dia do mês em que o inquilino paga. */
  diaVencimento: number
  inicio: string
  fim: string
  indiceReajuste: 'IGPM' | 'IPCA'
  /** Mês do ano em que reajusta (1 a 12). */
  mesReajuste: number
  status: StatusContrato
  ativo: boolean
}

export type StatusParcela = 'aberta' | 'paga' | 'atrasada'

/** Uma linha do carnê do inquilino. */
export type Parcela = {
  id: string
  contratoId: string
  /** AAAA-MM */
  competencia: string
  vencimento: string
  valor: number
  status: StatusParcela
  pagoEm: string | null
}

/** O que a corretora devolve ao proprietário depois de descontar a taxa. */
export type Repasse = {
  id: string
  contratoId: string
  competencia: string
  valorAluguel: number
  valorTaxa: number
  valorRepassado: number
  status: 'previsto' | 'pago'
  pagoEm: string | null
}

/* ------------------------------------------------------------------ *
 *  Comissão de venda
 * ------------------------------------------------------------------ */

export type Comissao = {
  id: string
  negocioId: string
  corretorId: string
  valorTotal: number
  parteCorretora: number
  parteCorretor: number
  status: 'prevista' | 'recebida'
  /** AAAA-MM: em que mês entra no caixa. */
  competencia: string
  recebidaEm: string | null
}

/* ------------------------------------------------------------------ *
 *  Caixa: o que a planilha guardava
 * ------------------------------------------------------------------ */

export type TipoLancamento = 'entrada' | 'saida'

export type FormaPagamento = 'pix' | 'dinheiro' | 'transferencia' | 'boleto' | 'cartao'

/**
 * Uma linha de dinheiro digitada à mão: a conta de luz, a placa na rua, a
 * taxa de cadastro que o inquilino pagou no balcão.
 *
 * O que o sistema já sabe — comissão de venda, taxa de administração,
 * repasse — **não** vira lançamento: é calculado a partir das outras
 * telas e aparece na mesma lista sem ser digitado de novo
 * (`lib/caixa.ts`). Digitar duas vezes é como a planilha erra.
 */
export type Lancamento = {
  id: string
  tipo: TipoLancamento
  /**
   * AAAA-MM-DD: o dia em que o dinheiro andou, não o da nota. **Vazio
   * enquanto é só uma conta a vencer** — nesse caso quem manda é o
   * `vencimento`, e dar baixa é o que preenche esta data.
   */
  data: string
  /**
   * AAAA-MM-DD: quando a conta vence. Vazio no lançamento feito direto,
   * de dinheiro que já andou.
   */
  vencimento: string
  valor: number
  /** Id do catálogo de `lib/caixa.ts`. */
  categoria: string
  descricao: string
  forma: FormaPagamento
  /** Amarras opcionais: despesa de escritório não tem nenhuma. */
  imovelId: string
  pessoaId: string
  corretorId: string
  /** Repete todo mês (sala, internet, contador). */
  fixo: boolean
  observacao: string
  criadoEm: string
  ativo: boolean
}

/* ------------------------------------------------------------------ *
 *  Aparência: tudo o que o cliente edita sozinho
 * ------------------------------------------------------------------ */

export type Depoimento = {
  id: string
  nome: string
  cidade: string
  texto: string
  publicado: boolean
}

export type Horario = {
  /** 0 = domingo */
  dia: number
  aberto: boolean
  inicio: string
  fim: string
}

export type Aparencia = {
  nomeFantasia: string
  creci: string
  cores: { marca: string; destaque: string }
  heroiTitulo: string
  heroiLinha: string
  sobre: string
  telefone: string
  whatsapp: string
  whatsapp2: string
  email: string
  endereco: string
  instagram: string
  facebook: string
  horarios: Horario[]
  depoimentos: Depoimento[]
  /** Padrões que o dono muda sem pedir nada à Livo. */
  taxaAdministracaoPadrao: number
  /** Dia do mês em que a corretora repassa o aluguel ao proprietário. */
  diaRepasse: number
  comissaoVendaPadrao: number
  divisaoCorretorPadrao: number
  /**
   * Textos de WhatsApp que o dono reescreveu, por id do catálogo
   * (`lib/mensagens.ts`). O que não está aqui usa o texto padrão.
   */
  mensagens: Record<string, string>
  /** Minutos entre um horário de visita e o próximo. */
  intervaloVisita: number
  /** Datas AAAA-MM-DD sem visita (feriado, agenda cheia). */
  bloqueios: string[]
}

/* ------------------------------------------------------------------ *
 *  O estado inteiro
 * ------------------------------------------------------------------ */

export type Dados = {
  membros: Membro[]
  imoveis: Imovel[]
  pessoas: Pessoa[]
  visitas: Visita[]
  negocios: Negocio[]
  contratos: Contrato[]
  parcelas: Parcela[]
  repasses: Repasse[]
  comissoes: Comissao[]
  lancamentos: Lancamento[]
  aparencia: Aparencia
}
