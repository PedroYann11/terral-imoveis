import { hojeISO, somarMeses } from '@/lib/formato'
import type { Lancamento, TipoLancamento } from '@/lib/tipos'

/**
 * O caixa da demonstração: catorze meses de conta de escritório, placa na
 * rua, anúncio em portal e as taxas que o balcão cobra.
 *
 * O que o sistema já calcula — comissão, taxa de administração, repasse —
 * **não** está aqui: entra na lista por `lib/caixa.ts`, direto das outras
 * telas. Este arquivo é só o que, antes, vivia na planilha.
 *
 * Como em `movimento.ts`, nada é sorteado na hora: a sequência é gerada
 * por conta, senão servidor e navegador desenhariam números diferentes.
 *
 * Valores inventados, na escala de uma corretora pequena do Cariri.
 */

const HOJE = hojeISO()
const MESES = 14

function serie(semente: number) {
  let estado = semente
  return () => {
    estado = (estado * 1103515245 + 12345) % 2147483648
    return estado / 2147483648
  }
}

const sorteio = serie(20260417)

/** AAAA-MM-DD a partir de um mês para trás e um dia do mês. */
const dia = (mesesAtras: number, d: number) =>
  `${somarMeses(HOJE, -mesesAtras).slice(0, 8)}${String(d).padStart(2, '0')}`

type Base = {
  tipo: Lancamento['tipo']
  categoria: string
  descricao: string
  valor: number
  dia: number
  forma: Lancamento['forma']
  fixo?: boolean
  pessoaId?: string
  imovelId?: string
  corretorId?: string
}

/** O que cai todo mês, sempre igual. É o chão da despesa. */
const TODO_MES: Base[] = [
  { tipo: 'saida', categoria: 'aluguel-sala', descricao: 'Sala comercial no Centro', valor: 1800, dia: 5, forma: 'transferencia', fixo: true },
  { tipo: 'saida', categoria: 'salario', descricao: 'Salário da recepção', valor: 1620, dia: 5, forma: 'transferencia', fixo: true },
  { tipo: 'saida', categoria: 'marketing', descricao: 'Assinatura do portal de imóveis', valor: 649, dia: 3, forma: 'cartao', fixo: true },
  { tipo: 'saida', categoria: 'sistema', descricao: 'Sistema e armazenamento de fotos', valor: 149, dia: 8, forma: 'cartao', fixo: true },
  { tipo: 'saida', categoria: 'internet', descricao: 'Internet e telefone fixo', valor: 189, dia: 10, forma: 'boleto', fixo: true },
  { tipo: 'saida', categoria: 'contador', descricao: 'Honorário do contador', valor: 450, dia: 15, forma: 'pix', fixo: true },
  { tipo: 'saida', categoria: 'imposto', descricao: 'DAS do mês', valor: 318, dia: 20, forma: 'boleto', fixo: true },
]

/** Varia de mês para mês, mas vem todo mês. */
const VARIAVEL: Array<{ categoria: string; descricao: string; de: number; ate: number; dia: number; forma: Lancamento['forma'] }> = [
  { categoria: 'energia', descricao: 'Energia da sala', de: 210, ate: 420, dia: 12, forma: 'boleto' },
  { categoria: 'agua', descricao: 'Água', de: 58, ate: 96, dia: 12, forma: 'boleto' },
  { categoria: 'combustivel', descricao: 'Combustível das visitas', de: 280, ate: 560, dia: 25, forma: 'cartao' },
  { categoria: 'marketing', descricao: 'Impulsionamento de anúncio', de: 120, ate: 480, dia: 18, forma: 'cartao' },
]

/** Acontece de vez em quando. Cada uma com a chance de aparecer no mês. */
const EVENTUAL: Array<{
  tipo: Lancamento['tipo']
  categoria: string
  descricao: string
  de: number
  ate: number
  chance: number
  pessoas?: string[]
  imoveis?: string[]
  corretores?: string[]
}> = [
  { tipo: 'saida', categoria: 'placa', descricao: 'Placa de venda', de: 160, ate: 260, chance: 0.8, imoveis: ['ter-104', 'ter-112', 'ter-127', 'ter-135', 'ter-140'] },
  { tipo: 'saida', categoria: 'fotos', descricao: 'Fotos e vídeo com drone', de: 320, ate: 650, chance: 0.5, imoveis: ['ter-106', 'ter-135', 'ter-145'] },
  { tipo: 'saida', categoria: 'manutencao', descricao: 'Limpeza antes da visita', de: 150, ate: 320, chance: 0.45, imoveis: ['ter-063', 'ter-078', 'ter-096'] },
  { tipo: 'saida', categoria: 'cartorio', descricao: 'Certidões e reconhecimento de firma', de: 90, ate: 480, chance: 0.5 },
  { tipo: 'saida', categoria: 'outra-saida', descricao: 'Café, água e material do escritório', de: 80, ate: 240, chance: 0.6 },
  { tipo: 'entrada', categoria: 'taxa-cadastro', descricao: 'Taxa de cadastro e análise', de: 180, ate: 320, chance: 0.9, pessoas: ['inq-01', 'inq-04', 'inq-06', 'inq-08'] },
  { tipo: 'entrada', categoria: 'vistoria', descricao: 'Vistoria de entrada', de: 160, ate: 280, chance: 0.5, pessoas: ['inq-02', 'inq-05', 'inq-07'] },
  { tipo: 'entrada', categoria: 'assessoria', descricao: 'Assessoria de documentação do financiamento', de: 500, ate: 1200, chance: 0.35, pessoas: ['int-03', 'int-07', 'int-11'] },
  { tipo: 'entrada', categoria: 'multa', descricao: 'Multa por saída antes do prazo', de: 900, ate: 1800, chance: 0.12, pessoas: ['inq-03'] },
]

const entre = (de: number, ate: number) => Math.round(de + sorteio() * (ate - de))
const umDe = <T,>(lista: T[]) => lista[Math.floor(sorteio() * lista.length)]

const LANCAMENTOS: Lancamento[] = []
let n = 0

const guardar = (base: Base, mesesAtras: number) => {
  const data = dia(mesesAtras, base.dia)
  // O mês corrente é parcial: depois de hoje nada aconteceu ainda. O que
  // é boleto vira conta a vencer; o resto simplesmente não existe.
  if (data > HOJE && !base.fixo) return
  n += 1
  LANCAMENTOS.push({
    id: `lc-${String(n).padStart(3, '0')}`,
    tipo: base.tipo,
    data: data > HOJE ? '' : data,
    vencimento: data > HOJE ? data : '',
    valor: base.valor,
    categoria: base.categoria,
    descricao: base.descricao,
    forma: base.forma,
    imovelId: base.imovelId ?? '',
    pessoaId: base.pessoaId ?? '',
    corretorId: base.corretorId ?? '',
    fixo: base.fixo ?? false,
    observacao: '',
    criadoEm: data,
    ativo: true,
  })
}

/**
 * As contas do mês corrente que ainda não foram pagas — inclusive uma
 * vencida, porque é a que o dono precisa ver primeiro.
 */
type ContaBase = [TipoLancamento, string, string, number, number]
//               [tipo, categoria, descrição, valor, dia do vencimento]

const A_VENCER: ContaBase[] = [
  ['saida', 'manutencao', 'Conserto do ar-condicionado da sala', 480, 12],
  ['saida', 'placa', 'Gráfica: 20 placas novas', 1280, 19],
  ['saida', 'imposto', 'IPTU do escritório · parcela 12', 310, 22],
  ['saida', 'imposto', 'Anuidade do CRECI', 640, 28],
  ['entrada', 'assessoria', 'Assessoria de documentação · 2ª parcela', 600, 20],
]

A_VENCER.forEach(([tipo, categoria, descricao, valor, diaDoMes]) => {
  n += 1
  LANCAMENTOS.push({
    id: `lc-${String(n).padStart(3, '0')}`,
    tipo,
    data: '',
    vencimento: dia(0, diaDoMes),
    valor,
    categoria,
    descricao,
    forma: 'boleto',
    imovelId: '',
    pessoaId: '',
    corretorId: '',
    fixo: false,
    observacao: '',
    criadoEm: dia(0, 1),
    ativo: true,
  })
})

for (let mes = MESES; mes >= 0; mes -= 1) {
  TODO_MES.forEach((base) => guardar(base, mes))

  VARIAVEL.forEach((v) =>
    guardar(
      {
        tipo: 'saida',
        categoria: v.categoria,
        descricao: v.descricao,
        valor: entre(v.de, v.ate),
        dia: v.dia,
        forma: v.forma,
      },
      mes,
    ),
  )

  EVENTUAL.forEach((e) => {
    if (sorteio() > e.chance) return
    guardar(
      {
        tipo: e.tipo,
        categoria: e.categoria,
        descricao: e.descricao,
        valor: entre(e.de, e.ate),
        dia: 2 + Math.floor(sorteio() * 24),
        forma: e.tipo === 'entrada' ? 'pix' : 'pix',
        pessoaId: e.pessoas ? umDe(e.pessoas) : undefined,
        imovelId: e.imoveis ? umDe(e.imoveis) : undefined,
        corretorId: e.corretores ? umDe(e.corretores) : undefined,
      },
      mes,
    )
  })
}

export { LANCAMENTOS }
