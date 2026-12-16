import { competenciaDe, hojeISO, somarDias, somarMeses } from '@/lib/formato'
import type {
  Comissao,
  Contrato,
  Negocio,
  Parcela,
  Repasse,
  StatusVisita,
  Visita,
} from '@/lib/tipos'
import { APARENCIA } from './aparencia'
import { IMOVEIS, VENDIDOS_EM } from './imoveis'

/**
 * O que se move: visita, funil de venda, contrato de locação, carnê,
 * repasse e comissão. Um ano e dois meses de histórico, para o financeiro
 * ter o que comparar mês a mês.
 *
 * Tudo é gerado por conta, nunca por sorteio: `Math.random()` daria dados
 * diferentes no servidor e no navegador, e a tela quebraria na hidratação.
 */

const HOJE = hojeISO()
const porId = new Map(IMOVEIS.map((i) => [i.id, i]))

/** Embaralhador determinístico: mesma semente, mesma sequência, sempre. */
function serie(semente: number) {
  let estado = semente
  return () => {
    estado = (estado * 1103515245 + 12345) % 2147483648
    return estado / 2147483648
  }
}

/* ================================================================== *
 *  Locação: contratos, carnê e repasse
 * ================================================================== */

type LinhaContrato = [string, string, string, number, number, number, number, number]
//                  [imovel, inquilino, corretor, taxa%, diaVenc, mesesDesdeInicio, duracaoMeses, mesReajuste]

const CONTRATOS_BASE: LinhaContrato[] = [
  ['ter-063', 'inq-01', 'm-dayane', 10, 10, 13, 30, 2],
  ['ter-045', 'inq-02', 'm-elenir', 10, 5, 14, 30, 1],
  ['ter-078', 'inq-03', 'm-dono', 12, 10, 12, 60, 3],
  ['ter-096', 'inq-04', 'm-nivaldo', 10, 15, 10, 30, 5],
  ['ter-131', 'inq-05', 'm-dayane', 12, 5, 9, 24, 6],
  ['ter-159', 'inq-06', 'm-elenir', 10, 10, 8, 12, 7],
  ['ter-128', 'inq-07', 'm-nivaldo', 10, 20, 11, 30, 4],
  ['ter-137', 'inq-08', 'm-dayane', 10, 5, 7, 30, 8],
]

export const CONTRATOS: Contrato[] = CONTRATOS_BASE.map(
  ([imovelId, inquilinoId, corretorId, taxa, dia, mesesDesde, duracao, mesReajuste], n) => {
    const imovel = porId.get(imovelId)!
    const inicio = somarMeses(HOJE, -mesesDesde).slice(0, 8) + String(dia).padStart(2, '0')
    return {
      id: `ct-${String(n + 1).padStart(2, '0')}`,
      imovelId,
      inquilinoId,
      proprietarioId: imovel.proprietarioId,
      corretorId,
      aluguel: imovel.preco,
      taxaAdministracao: taxa,
      diaVencimento: dia,
      inicio,
      fim: somarMeses(inicio, duracao),
      indiceReajuste: n % 3 === 0 ? 'IPCA' : 'IGPM',
      mesReajuste,
      // O da kitnet está acabando: vira "em aviso" e aparece no Início.
      status: duracao - mesesDesde <= 4 ? 'em-aviso' : 'ativo',
      ativo: true,
    }
  },
)

/**
 * O carnê. Uma parcela por mês desde o início do contrato até o mês atual.
 *
 * Quem paga em dia paga; o contrato da Gorete (ct-07) atrasa de vez em
 * quando e tem o mês corrente em aberto — é o caso que a tela de
 * inadimplência precisa mostrar.
 */
function montarParcelas(): Parcela[] {
  const lista: Parcela[] = []
  const mesAtual = competenciaDe(HOJE)
  const diaHoje = Number(HOJE.slice(8, 10))

  CONTRATOS.forEach((contrato) => {
    const sorteia = serie(contrato.id.charCodeAt(3) * 977 + 31)
    let competencia = competenciaDe(contrato.inicio)
    let n = 0

    while (competencia <= mesAtual) {
      const vencimento = `${competencia}-${String(contrato.diaVencimento).padStart(2, '0')}`
      const atrasador = contrato.id === 'ct-07'
      const sorte = sorteia()

      let status: Parcela['status'] = 'paga'
      let pagoEm: string | null = vencimento

      if (competencia === mesAtual) {
        // O mês corrente: pago se já venceu e o inquilino é pontual.
        if (contrato.diaVencimento > diaHoje) {
          status = 'aberta'
          pagoEm = null
        } else if (atrasador) {
          status = 'atrasada'
          pagoEm = null
        } else {
          status = 'paga'
          pagoEm = vencimento
        }
      } else if (atrasador && sorte > 0.6) {
        // Atrasou, mas acabou pagando com uns dias de folga.
        status = 'paga'
        pagoEm = somarDias(vencimento, 4 + Math.floor(sorte * 9))
      } else if (!atrasador && sorte > 0.93) {
        status = 'paga'
        pagoEm = somarDias(vencimento, 2)
      }

      // No contrato da Gorete: um mês antigo que ficou para trás de vez e
      // o mês passado, que é o que a corretora está cobrando agora.
      if (atrasador && (n === 3 || competencia === competenciaDe(somarMeses(HOJE, -1)))) {
        status = 'atrasada'
        pagoEm = null
      }

      lista.push({
        id: `pc-${contrato.id}-${competencia}`,
        contratoId: contrato.id,
        competencia,
        vencimento,
        valor: contrato.aluguel,
        status,
        pagoEm,
      })

      competencia = competenciaDe(somarMeses(`${competencia}-01`, 1))
      n += 1
    }
  })

  return lista
}

export const PARCELAS: Parcela[] = montarParcelas()

/** O repasse só existe quando o inquilino pagou: é o dinheiro dele seguindo. */
export const REPASSES: Repasse[] = PARCELAS.filter((p) => p.status === 'paga').map((parcela) => {
  const contrato = CONTRATOS.find((c) => c.id === parcela.contratoId)!
  const taxa = Math.round((parcela.valor * contrato.taxaAdministracao) / 100)
  const mesAtual = competenciaDe(HOJE)
  return {
    id: `rp-${parcela.id.slice(3)}`,
    contratoId: contrato.id,
    competencia: parcela.competencia,
    valorAluguel: parcela.valor,
    valorTaxa: taxa,
    valorRepassado: parcela.valor - taxa,
    // A corretora repassa dois dias depois de receber. O mês corrente fica previsto.
    status: parcela.competencia < mesAtual ? 'pago' : 'previsto',
    pagoEm: parcela.competencia < mesAtual ? somarDias(parcela.pagoEm!, 2) : null,
  }
})

/* ================================================================== *
 *  Venda: funil e comissão
 * ================================================================== */

type LinhaNegocio = [string, string, string, Negocio['etapa'], number, number, string]
//                  [imovel, pessoa, corretor, etapa, diasAberto, proposta, observacao]

const NEGOCIOS_ABERTOS: LinhaNegocio[] = [
  ['ter-104', 'int-01', 'm-nivaldo', 'proposta', 28, 840000, 'Ofereceu 840. O proprietário quer 870. Diferença de 30 mil.'],
  ['ter-135', 'int-02', 'm-dono', 'documentacao', 44, 1210000, 'Financiamento aprovado. Aguardando a certidão do cartório.'],
  ['ter-087', 'int-03', 'm-dayane', 'visita', 11, 0, 'Quer ver de novo com a irmã antes de propor.'],
  ['ter-112', 'int-04', 'm-nivaldo', 'proposta', 61, 600000, 'Proposta à vista, abaixo da tabela. O proprietário está pensando.'],
  ['ter-033', 'int-05', 'm-elenir', 'documentacao', 19, 720000, 'Reservado. Sinal pago, escritura marcada para o dia 20.'],
  ['ter-056', 'int-06', 'm-dayane', 'interesse', 7, 0, 'Pediu a planta por WhatsApp.'],
  ['ter-127', 'int-07', 'm-dono', 'visita', 4, 0, 'Visita marcada para sábado de manhã.'],
  ['ter-106', 'int-10', 'm-dono', 'proposta', 73, 1750000, 'Investidor de Fortaleza. Proposta com 60 dias para pagar.'],
  ['ter-153', 'int-08', 'm-elenir', 'interesse', 13, 0, 'Perguntou se aceita financiamento pela Caixa.'],
  ['ter-118', 'int-14', 'm-dono', 'visita', 36, 0, 'Já viu duas vezes. Vai levar o pedreiro na terceira.'],
  ['ter-142', 'int-15', 'm-nivaldo', 'interesse', 22, 0, ''],
  ['ter-162', 'int-09', 'm-elenir', 'interesse', 3, 0, 'Chegou pelo site. Primeiro contato ainda hoje.'],
  ['ter-176', 'int-12', 'm-nivaldo', 'visita', 9, 0, ''],
  ['ter-188', 'int-17', 'm-elenir', 'interesse', 1, 0, 'Entrou pelo site hoje de manhã.'],
  ['ter-098', 'int-25', 'm-nivaldo', 'proposta', 40, 530000, 'Ofereceu 530, à vista. Proprietário pediu 24h para responder.'],
]

const NEGOCIOS_PERDIDOS: Array<[string, string, string, number, string]> = [
  ['ter-071', 'int-18', 'm-dono', 88, 'Comprou de outra imobiliária, mais perto da avenida.'],
  ['ter-091', 'int-19', 'm-nivaldo', 134, 'Não conseguiu aprovar o financiamento.'],
  ['ter-084', 'int-24', 'm-elenir', 57, 'Desistiu de mudar de cidade.'],
  ['ter-193', 'int-13', 'm-dayane', 41, 'Achou a reforma cara demais depois do orçamento.'],
  ['ter-145', 'int-20', 'm-dayane', 29, 'Parou de responder. Três tentativas.'],
]

/** Vendas já fechadas: as do histórico, mais as duas ainda marcadas como vendidas. */
const NEGOCIOS_FECHADOS: Array<[string, string, string, number]> = [
  ['ter-012', 'int-10', 'm-nivaldo', 352000],
  ['ter-018', 'int-06', 'm-dayane', 222000],
  ['ter-021', 'int-19', 'm-elenir', 126000],
  ['ter-027', 'int-04', 'm-dayane', 410000],
  ['ter-031', 'int-02', 'm-dono', 275000],
  ['ter-038', 'int-15', 'm-nivaldo', 360000],
  ['ter-042', 'int-18', 'm-dono', 570000],
  ['ter-049', 'int-05', 'm-elenir', 442000],
  ['ter-054', 'int-14', 'm-nivaldo', 490000],
  ['ter-061', 'int-20', 'm-dayane', 205000],
  ['ter-068', 'int-08', 'm-elenir', 400000],
  ['ter-075', 'int-16', 'm-dayane', 240000],
  ['ter-091', 'int-11', 'm-nivaldo', 388000],
  ['ter-151', 'int-13', 'm-dayane', 605000],
]

function montarNegocios(): Negocio[] {
  const padrao = {
    comissaoPercentual: APARENCIA.comissaoVendaPadrao,
    divisaoCorretorPercentual: APARENCIA.divisaoCorretorPadrao,
    motivoPerda: '',
    ativo: true,
  }

  const abertos: Negocio[] = NEGOCIOS_ABERTOS.map(
    ([imovelId, pessoaId, corretorId, etapa, dias, proposta, observacao], n) => ({
      ...padrao,
      id: `ng-a${String(n + 1).padStart(2, '0')}`,
      imovelId,
      pessoaId,
      corretorId,
      etapa,
      valorProposta: proposta,
      valorFechado: 0,
      observacao,
      abertoEm: somarDias(HOJE, -dias),
      fechadoEm: null,
    }),
  )

  const perdidos: Negocio[] = NEGOCIOS_PERDIDOS.map(
    ([imovelId, pessoaId, corretorId, dias, motivo], n) => ({
      ...padrao,
      id: `ng-p${String(n + 1).padStart(2, '0')}`,
      imovelId,
      pessoaId,
      corretorId,
      etapa: 'perdido' as const,
      valorProposta: 0,
      valorFechado: 0,
      motivoPerda: motivo,
      observacao: '',
      abertoEm: somarDias(HOJE, -dias - 30),
      fechadoEm: somarDias(HOJE, -dias),
    }),
  )

  const fechados: Negocio[] = NEGOCIOS_FECHADOS.map(
    ([imovelId, pessoaId, corretorId, valor], n) => {
      // As duas vendas fora do histórico: uma antiga e a do mês corrente —
      // sem ela o painel abriria com o mês zerado e pareceria parado.
      const fechadoEm = VENDIDOS_EM[imovelId] ?? somarDias(HOJE, imovelId === 'ter-091' ? -205 : -8)
      // Comissão varia um pouco: nem toda venda sai na tabela.
      const variacao = [6, 6, 5, 6, 6.5, 6, 5.5, 6, 6, 5, 6, 6, 6, 6.5][n]
      return {
        ...padrao,
        id: `ng-f${String(n + 1).padStart(2, '0')}`,
        imovelId,
        pessoaId,
        corretorId,
        etapa: 'fechado' as const,
        valorProposta: valor,
        valorFechado: valor,
        comissaoPercentual: variacao,
        observacao: '',
        abertoEm: somarDias(fechadoEm, -(45 + n * 4)),
        fechadoEm,
      }
    },
  )

  return [...abertos, ...perdidos, ...fechados]
}

export const NEGOCIOS: Negocio[] = montarNegocios()

/** Toda venda fechada gera uma comissão, dividida entre a casa e o corretor. */
export const COMISSOES: Comissao[] = NEGOCIOS.filter((n) => n.etapa === 'fechado').map((negocio) => {
  const total = Math.round((negocio.valorFechado * negocio.comissaoPercentual) / 100)
  const doCorretor = Math.round((total * negocio.divisaoCorretorPercentual) / 100)
  const fechadoEm = negocio.fechadoEm!
  // A corretora recebe no fechamento da escritura, uns 30 dias depois.
  const previstaPara = somarDias(fechadoEm, 30)
  const jaEntrou = previstaPara <= HOJE
  return {
    id: `cm-${negocio.id.slice(3)}`,
    negocioId: negocio.id,
    corretorId: negocio.corretorId,
    valorTotal: total,
    parteCorretora: total - doCorretor,
    parteCorretor: doCorretor,
    status: jaEntrou ? ('recebida' as const) : ('prevista' as const),
    competencia: competenciaDe(previstaPara),
    recebidaEm: jaEntrou ? previstaPara : null,
  }
})

/* ================================================================== *
 *  Visitas
 * ================================================================== */

type LinhaVisita = [string, string, string, number, string, StatusVisita, Visita['canal'], string]
//                 [imovel, pessoa, corretor, diasAPartirDeHoje, hora, status, canal, observacao]

const VISITAS_BASE: LinhaVisita[] = [
  /* ---- marcadas, à frente ---- */
  ['ter-104', 'int-01', 'm-nivaldo', 1, '09:00', 'confirmada', 'site', 'Vem com o marido.'],
  ['ter-135', 'int-02', 'm-dono', 1, '15:30', 'marcada', 'whatsapp', ''],
  ['ter-127', 'int-07', 'm-dono', 2, '09:30', 'confirmada', 'site', 'Primeira visita. Quer ver o pomar.'],
  ['ter-087', 'int-03', 'm-dayane', 2, '16:00', 'marcada', 'site', 'Quer ver a vaga de garagem também.'],
  ['ter-153', 'int-08', 'm-elenir', 3, '10:00', 'confirmada', 'telefone', ''],
  ['ter-188', 'int-17', 'm-elenir', 3, '14:00', 'marcada', 'site', 'Entrou pelo site hoje.'],
  ['ter-176', 'int-12', 'm-nivaldo', 4, '08:30', 'marcada', 'whatsapp', ''],
  ['ter-118', 'int-14', 'm-dono', 4, '11:00', 'confirmada', 'balcao', 'Terceira visita. Vai levar o pedreiro.'],
  ['ter-162', 'int-09', 'm-elenir', 5, '09:00', 'marcada', 'site', ''],
  ['ter-142', 'int-15', 'm-nivaldo', 6, '16:30', 'marcada', 'site', ''],
  ['ter-106', 'int-10', 'm-dono', 7, '09:00', 'confirmada', 'telefone', 'Vem de Fortaleza. Confirmar na véspera.'],
  ['ter-172', 'int-16', 'm-dono', 8, '10:30', 'marcada', 'balcao', 'Quer medir a vitrine.'],
  ['ter-056', 'int-06', 'm-dayane', 9, '15:00', 'marcada', 'whatsapp', ''],
  ['ter-167', 'int-21', 'm-dayane', 10, '08:30', 'marcada', 'site', ''],
  ['ter-180', 'int-23', 'm-elenir', 11, '14:30', 'marcada', 'whatsapp', ''],

  /* ---- hoje ---- */
  ['ter-098', 'int-25', 'm-nivaldo', 0, '09:00', 'confirmada', 'site', ''],
  ['ter-033', 'int-05', 'm-elenir', 0, '14:00', 'confirmada', 'telefone', 'Assinatura do sinal depois da visita.'],
  ['ter-121', 'int-22', 'm-elenir', 0, '16:30', 'marcada', 'site', 'Chegou pelo site de madrugada.'],

  /* ---- passadas ---- */
  ['ter-104', 'int-11', 'm-nivaldo', -2, '10:00', 'realizada', 'site', ''],
  ['ter-112', 'int-04', 'm-nivaldo', -4, '16:00', 'realizada', 'placa' as never, ''],
  ['ter-065', 'int-19', 'm-dayane', -5, '09:30', 'realizada', 'whatsapp', ''],
  ['ter-087', 'int-20', 'm-dayane', -6, '11:00', 'faltou', 'site', 'Não apareceu e não avisou.'],
  ['ter-135', 'int-02', 'm-dono', -7, '15:00', 'realizada', 'indicacao' as never, 'Segunda visita, já com a esposa.'],
  ['ter-145', 'int-20', 'm-dayane', -9, '08:30', 'cancelada', 'site', 'Cancelou na véspera.'],
  ['ter-193', 'int-13', 'm-dayane', -11, '14:00', 'realizada', 'portal' as never, 'Levou orçamento de reforma.'],
  ['ter-106', 'int-18', 'm-dono', -13, '09:00', 'realizada', 'telefone', ''],
  ['ter-033', 'int-05', 'm-elenir', -14, '10:30', 'realizada', 'site', 'Primeira visita.'],
  ['ter-084', 'int-24', 'm-elenir', -16, '16:00', 'realizada', 'site', ''],
  ['ter-118', 'int-14', 'm-dono', -18, '09:30', 'realizada', 'balcao', 'Segunda visita.'],
  ['ter-071', 'int-18', 'm-dono', -21, '11:00', 'realizada', 'telefone', ''],
  ['ter-091', 'int-11', 'm-nivaldo', -24, '15:30', 'realizada', 'site', ''],
  ['ter-151', 'int-13', 'm-dayane', -27, '08:30', 'realizada', 'whatsapp', ''],
  ['ter-056', 'int-06', 'm-dayane', -30, '14:30', 'faltou', 'site', ''],
  ['ter-127', 'int-10', 'm-dono', -33, '10:00', 'realizada', 'site', ''],
  ['ter-142', 'int-15', 'm-nivaldo', -36, '16:00', 'realizada', 'placa' as never, ''],
  ['ter-104', 'int-01', 'm-nivaldo', -38, '09:00', 'realizada', 'site', 'Primeira visita. Gostou da varanda.'],
  ['ter-176', 'int-12', 'm-nivaldo', -41, '11:30', 'cancelada', 'whatsapp', ''],
  ['ter-110', 'int-09', 'm-dayane', -44, '15:00', 'realizada', 'site', ''],
  ['ter-164', 'int-16', 'm-dono', -47, '09:30', 'realizada', 'balcao', ''],
  ['ter-153', 'int-08', 'm-elenir', -51, '14:00', 'realizada', 'telefone', ''],
  ['ter-098', 'int-25', 'm-nivaldo', -55, '10:30', 'realizada', 'site', 'Primeira visita.'],
  ['ter-119', 'int-19', 'm-elenir', -58, '16:30', 'realizada', 'site', ''],
  ['ter-140', 'int-22', 'm-dayane', -62, '08:30', 'realizada', 'portal' as never, ''],
  ['ter-128', 'inq-07', 'm-nivaldo', -66, '11:00', 'realizada', 'site', 'Visita que virou contrato de aluguel.'],
  ['ter-159', 'inq-06', 'm-elenir', -71, '15:30', 'realizada', 'whatsapp', ''],
]

const CANAIS: Visita['canal'][] = ['site', 'whatsapp', 'telefone', 'balcao']

export const VISITAS: Visita[] = VISITAS_BASE.map(
  ([imovelId, pessoaId, corretorId, deslocamento, hora, status, canal, observacao], n) => ({
    id: `vs-${String(n + 1).padStart(3, '0')}`,
    imovelId,
    pessoaId,
    corretorId,
    data: somarDias(HOJE, deslocamento),
    hora,
    canal: CANAIS.includes(canal) ? canal : 'telefone',
    observacao,
    status,
    criadoEm: somarDias(HOJE, deslocamento - (3 + (n % 5))),
  }),
)
