'use client'

/**
 * A PORTA DOS DADOS. As telas só falam com este arquivo.
 *
 * Hoje ele serve os exemplos e guarda o que você mexeu no `localStorage`.
 * Quando o Supabase entrar, é aqui — e só aqui — que as funções passam a
 * chamar o banco. Nenhuma tela muda.
 *
 * O modo é decidido pelo ambiente, como no sistema do escritório:
 *   com  NEXT_PUBLIC_SUPABASE_URL  →  banco e Auth de verdade;
 *   sem  ela                       →  demonstração, com os exemplos.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { EXEMPLOS } from './exemplos'
import { hojeISO, somarMeses as somarMesesISO } from '@/lib/formato'
import type {
  Aparencia,
  Comissao,
  Contrato,
  Dados,
  Imovel,
  Lancamento,
  Membro,
  Negocio,
  Parcela,
  Pessoa,
  Repasse,
  Visita,
} from '@/lib/tipos'

export const MODO_DEMONSTRACAO = !process.env.NEXT_PUBLIC_SUPABASE_URL

const CHAVE = 'terral:v2'

/**
 * As cores de etiqueta da equipe. Escolhidas para se distinguirem na lista
 * e no funil, inclusive para quem não separa vermelho de verde.
 */
export const CORES_EQUIPE = [
  '#1C3D54',
  '#C2683C',
  '#2E6B4F',
  '#7A4A86',
  '#8A6D3B',
  '#2F6F8F',
  '#9C4A5A',
  '#4A5A2F',
]

/* ------------------------------------------------------------------ *
 *  As ações
 * ------------------------------------------------------------------ */

export type Acoes = {
  salvarImovel: (imovel: Imovel) => void
  novoImovel: (dados: Partial<Imovel>) => Imovel
  arquivarImovel: (id: string) => void
  mudarSituacao: (id: string, situacao: Imovel['situacao']) => void
  alternarDestaque: (id: string) => void
  registrarVisualizacao: (id: string) => void

  salvarPessoa: (pessoa: Pessoa) => void
  novaPessoa: (dados: Partial<Pessoa>) => Pessoa
  arquivarPessoa: (id: string) => void

  salvarMembro: (membro: Membro) => void
  novoMembro: (dados: Partial<Membro>) => Membro
  /** Tira do ar sem apagar: o histórico dele continua de pé. */
  desligarMembro: (id: string) => void
  religarMembro: (id: string) => void
  /** Passa imóveis, clientes, negócios e visitas de um corretor a outro. */
  transferirCarteira: (de: string, para: string) => void

  marcarVisita: (dados: Omit<Visita, 'id' | 'criadoEm'>) => Visita
  mudarStatusVisita: (id: string, status: Visita['status']) => void
  salvarVisita: (visita: Visita) => void

  salvarNegocio: (negocio: Negocio) => void
  novoNegocio: (dados: Partial<Negocio>) => Negocio
  moverNegocio: (id: string, etapa: Negocio['etapa']) => void

  novoContrato: (dados: Partial<Contrato>) => Contrato
  encerrarContrato: (id: string) => void
  salvarContrato: (contrato: Contrato) => void
  baixarParcela: (id: string) => void
  reabrirParcela: (id: string) => void
  pagarRepasse: (id: string) => void
  receberComissao: (id: string) => void

  /** O caixa digitado à mão: conta de luz, placa, taxa de cadastro. */
  novoLancamento: (dados: Partial<Lancamento>) => Lancamento
  salvarLancamento: (lancamento: Lancamento) => void
  /** Remoção suave: a linha some da lista, o histórico continua de pé. */
  apagarLancamento: (id: string) => void
  /** Repete um lançamento no mês seguinte, com o mesmo dia e valor. */
  repetirLancamento: (id: string) => void
  /** A conta foi paga ou recebida hoje: vira dinheiro que andou. */
  baixarConta: (id: string) => void
  /** Desfaz a baixa: volta a ser conta a vencer. */
  reabrirConta: (id: string) => void

  salvarAparencia: (aparencia: Aparencia) => void
  restaurarDemonstracao: () => void
}

type Caixa = { dados: Dados; acoes: Acoes; carregado: boolean }

const Contexto = createContext<Caixa | null>(null)

/* ------------------------------------------------------------------ *
 *  O provedor
 * ------------------------------------------------------------------ */

export function ProvedorDados({ children }: { children: ReactNode }) {
  // Começa sempre nos exemplos: servidor e navegador renderizam igual.
  // O que estava salvo entra depois, no efeito — nunca durante a hidratação.
  const [dados, definir] = useState<Dados>(EXEMPLOS)
  const [carregado, marcarCarregado] = useState(false)

  useEffect(() => {
    try {
      const bruto = window.localStorage.getItem(CHAVE)
      if (bruto) {
        const salvo = JSON.parse(bruto) as Partial<Dados>
        definir((atual) => ({ ...atual, ...salvo }))
      }
    } catch {
      /* cota cheia, modo privado ou JSON velho: segue com os exemplos */
    }
    marcarCarregado(true)
  }, [])

  const guardar = useCallback((proximo: Dados) => {
    definir(proximo)
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(proximo))
    } catch {
      /* sem espaço: a sessão continua, só não sobrevive ao recarregar */
    }
  }, [])

  const acoes = useMemo<Acoes>(() => {
    /** Aplica uma mudança sobre o estado mais recente. */
    const mudar = (receita: (atual: Dados) => Dados) => {
      definir((atual) => {
        const proximo = receita(atual)
        try {
          window.localStorage.setItem(CHAVE, JSON.stringify(proximo))
        } catch {
          /* ignora */
        }
        return proximo
      })
    }

    const novoId = (prefixo: string) =>
      `${prefixo}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`

    return {
      /* ---------------- imóveis ---------------- */
      salvarImovel: (imovel) =>
        mudar((a) => ({ ...a, imoveis: a.imoveis.map((i) => (i.id === imovel.id ? imovel : i)) })),

      novoImovel: (parcial) => {
        const numeros = EXEMPLOS.imoveis
          .map((i) => Number(i.codigo.replace(/\D/g, '')))
          .filter(Number.isFinite)
        const codigo = `TER-${String(Math.max(...numeros, 100) + 1).padStart(3, '0')}`
        const imovel: Imovel = {
          id: novoId('im'),
          codigo,
          titulo: 'Imóvel sem título',
          tipo: 'casa',
          finalidade: 'venda',
          situacao: 'pausado',
          preco: 0,
          condominio: 0,
          iptu: 0,
          quartos: 0,
          suites: 0,
          banheiros: 0,
          vagas: 0,
          area: 0,
          areaTerreno: 0,
          bairro: '',
          cidade: 'Juazeiro do Norte',
          endereco: '',
          lat: -7.2131,
          lng: -39.3153,
          descricao: '',
          destaques: [],
          fotos: [],
          proprietarioId: '',
          corretorId: '',
          destaque: false,
          exclusivoAte: null,
          visualizacoes: 0,
          criadoEm: hojeISO(),
          ativo: true,
          ...parcial,
        }
        mudar((a) => ({ ...a, imoveis: [imovel, ...a.imoveis] }))
        return imovel
      },

      arquivarImovel: (id) =>
        mudar((a) => ({
          ...a,
          imoveis: a.imoveis.map((i) => (i.id === id ? { ...i, ativo: false } : i)),
        })),

      mudarSituacao: (id, situacao) =>
        mudar((a) => ({
          ...a,
          imoveis: a.imoveis.map((i) => (i.id === id ? { ...i, situacao } : i)),
        })),

      alternarDestaque: (id) =>
        mudar((a) => ({
          ...a,
          imoveis: a.imoveis.map((i) => (i.id === id ? { ...i, destaque: !i.destaque } : i)),
        })),

      registrarVisualizacao: (id) =>
        mudar((a) => ({
          ...a,
          imoveis: a.imoveis.map((i) =>
            i.id === id ? { ...i, visualizacoes: i.visualizacoes + 1 } : i,
          ),
        })),

      /* ---------------- pessoas ---------------- */
      salvarPessoa: (pessoa) =>
        mudar((a) => ({ ...a, pessoas: a.pessoas.map((p) => (p.id === pessoa.id ? pessoa : p)) })),

      novaPessoa: (parcial) => {
        const pessoa: Pessoa = {
          id: novoId('ps'),
          nome: '',
          telefone: '',
          telefone2: '',
          email: '',
          documento: '',
          papeis: ['interessado'],
          cidade: 'Juazeiro do Norte',
          observacao: '',
          corretorId: '',
          origem: 'balcao',
          criadoEm: hojeISO(),
          ativo: true,
          ...parcial,
        }
        mudar((a) => ({ ...a, pessoas: [pessoa, ...a.pessoas] }))
        return pessoa
      },

      arquivarPessoa: (id) =>
        mudar((a) => ({
          ...a,
          pessoas: a.pessoas.map((p) => (p.id === id ? { ...p, ativo: false } : p)),
        })),

      /* ---------------- equipe ---------------- */
      salvarMembro: (membro) =>
        mudar((a) => ({ ...a, membros: a.membros.map((m) => (m.id === membro.id ? membro : m)) })),

      novoMembro: (parcial) => {
        const membro: Membro = {
          id: novoId('m'),
          nome: '',
          nivel: 'corretor',
          creci: '',
          telefone: '',
          email: '',
          cor: CORES_EQUIPE[0],
          entrouEm: hojeISO(),
          ativo: true,
          ...parcial,
        }
        mudar((a) => ({ ...a, membros: [...a.membros, membro] }))
        return membro
      },

      // Desligar não apaga: a venda que ele fechou continua no histórico,
      // com o nome dele. Só para de aparecer onde se escolhe corretor.
      desligarMembro: (id) =>
        mudar((a) => ({
          ...a,
          membros: a.membros.map((m) => (m.id === id ? { ...m, ativo: false } : m)),
        })),

      religarMembro: (id) =>
        mudar((a) => ({
          ...a,
          membros: a.membros.map((m) => (m.id === id ? { ...m, ativo: true } : m)),
        })),

      // A comissão NÃO vai junto de propósito: o que ele ganhou continua
      // sendo dele no histórico, mesmo depois de a carteira trocar de mão.
      transferirCarteira: (de, para) =>
        mudar((a) => {
          const trocar = <T extends { corretorId: string }>(lista: T[]) =>
            lista.map((item) => (item.corretorId === de ? { ...item, corretorId: para } : item))
          return {
            ...a,
            imoveis: trocar(a.imoveis),
            pessoas: trocar(a.pessoas),
            negocios: trocar(a.negocios),
            contratos: trocar(a.contratos),
            visitas: a.visitas.map((v) =>
              v.corretorId === de && (v.status === 'marcada' || v.status === 'confirmada')
                ? { ...v, corretorId: para }
                : v,
            ),
          }
        }),

      /* ---------------- visitas ---------------- */
      marcarVisita: (parcial) => {
        const visita: Visita = { ...parcial, id: novoId('vs'), criadoEm: hojeISO() }
        mudar((a) => ({ ...a, visitas: [visita, ...a.visitas] }))
        return visita
      },

      mudarStatusVisita: (id, status) =>
        mudar((a) => ({
          ...a,
          visitas: a.visitas.map((v) => (v.id === id ? { ...v, status } : v)),
        })),

      salvarVisita: (visita) =>
        mudar((a) => ({ ...a, visitas: a.visitas.map((v) => (v.id === visita.id ? visita : v)) })),

      /* ---------------- negócios ---------------- */
      salvarNegocio: (negocio) =>
        mudar((a) => ({
          ...a,
          negocios: a.negocios.map((n) => (n.id === negocio.id ? negocio : n)),
        })),

      novoNegocio: (parcial) => {
        const negocio: Negocio = {
          id: novoId('ng'),
          imovelId: '',
          pessoaId: '',
          corretorId: '',
          etapa: 'interesse',
          valorProposta: 0,
          valorFechado: 0,
          comissaoPercentual: EXEMPLOS.aparencia.comissaoVendaPadrao,
          divisaoCorretorPercentual: EXEMPLOS.aparencia.divisaoCorretorPadrao,
          motivoPerda: '',
          observacao: '',
          abertoEm: hojeISO(),
          fechadoEm: null,
          ativo: true,
          ...parcial,
        }
        mudar((a) => ({ ...a, negocios: [negocio, ...a.negocios] }))
        return negocio
      },

      /**
       * Mover para "fechado" não é só trocar a etapa: gera a comissão.
       * É a mesma conta que a tela do financeiro mostra — por isso mora
       * aqui, e não na tela.
       */
      moverNegocio: (id, etapa) =>
        mudar((a) => {
          const negocio = a.negocios.find((n) => n.id === id)
          if (!negocio) return a

          const hoje = hojeISO()
          const fechando = etapa === 'fechado' && negocio.etapa !== 'fechado'
          const valorFechado = fechando
            ? negocio.valorProposta ||
              a.imoveis.find((i) => i.id === negocio.imovelId)?.preco ||
              0
            : negocio.valorFechado

          const atualizado: Negocio = {
            ...negocio,
            etapa,
            valorFechado,
            fechadoEm: etapa === 'fechado' || etapa === 'perdido' ? hoje : null,
          }

          let comissoes: Comissao[] = a.comissoes
          let imoveis = a.imoveis

          if (fechando) {
            const total = Math.round((valorFechado * negocio.comissaoPercentual) / 100)
            const doCorretor = Math.round((total * negocio.divisaoCorretorPercentual) / 100)
            comissoes = [
              {
                id: `cm-${negocio.id.slice(3)}`,
                negocioId: negocio.id,
                corretorId: negocio.corretorId,
                valorTotal: total,
                parteCorretora: total - doCorretor,
                parteCorretor: doCorretor,
                status: 'prevista',
                competencia: hoje.slice(0, 7),
                recebidaEm: null,
              },
              ...a.comissoes.filter((c) => c.negocioId !== negocio.id),
            ]
            imoveis = a.imoveis.map((i) =>
              i.id === negocio.imovelId ? { ...i, situacao: 'vendido' as const } : i,
            )
          }

          return {
            ...a,
            imoveis,
            comissoes,
            negocios: a.negocios.map((n) => (n.id === id ? atualizado : n)),
          }
        }),

      /* ---------------- locação e dinheiro ---------------- */

      /**
       * Contrato novo nasce com o carnê. Quem decide as parcelas é esta
       * função, não a tela: uma por mês, do início até o mês corrente,
       * vencendo no dia combinado. O imóvel passa a "alugado".
       */
      novoContrato: (parcial) => {
        const hoje = hojeISO()
        const contrato: Contrato = {
          id: novoId('ct'),
          imovelId: '',
          inquilinoId: '',
          proprietarioId: '',
          corretorId: '',
          aluguel: 0,
          taxaAdministracao: EXEMPLOS.aparencia.taxaAdministracaoPadrao,
          diaVencimento: 10,
          inicio: hoje,
          fim: somarMesesISO(hoje, 30),
          indiceReajuste: 'IGPM',
          mesReajuste: Number(hoje.slice(5, 7)),
          status: 'ativo',
          ativo: true,
          ...parcial,
        }

        const parcelas: Parcela[] = []
        let competencia = contrato.inicio.slice(0, 7)
        const mesAtual = hoje.slice(0, 7)
        let n = 0
        while (competencia <= mesAtual && n < 60) {
          n += 1
          const vencimento = `${competencia}-${String(contrato.diaVencimento).padStart(2, '0')}`
          parcelas.push({
            id: `pc-${contrato.id.slice(3)}-${String(n).padStart(2, '0')}`,
            contratoId: contrato.id,
            competencia,
            vencimento,
            valor: contrato.aluguel,
            status: vencimento < hoje ? 'atrasada' : 'aberta',
            pagoEm: null,
          })
          competencia = somarMesesISO(`${competencia}-01`, 1).slice(0, 7)
        }

        mudar((a) => ({
          ...a,
          contratos: [contrato, ...a.contratos],
          parcelas: [...parcelas, ...a.parcelas],
          imoveis: a.imoveis.map((i) =>
            i.id === contrato.imovelId ? { ...i, situacao: 'alugado' as const } : i,
          ),
        }))
        return contrato
      },

      encerrarContrato: (id) =>
        mudar((a) => {
          const contrato = a.contratos.find((c) => c.id === id)
          if (!contrato) return a
          return {
            ...a,
            contratos: a.contratos.map((c) =>
              c.id === id ? { ...c, status: 'encerrado' as const } : c,
            ),
            // As parcelas em aberto somem: ninguém cobra aluguel de quem saiu.
            parcelas: a.parcelas.filter((p) => p.contratoId !== id || p.status === 'paga'),
            imoveis: a.imoveis.map((i) =>
              i.id === contrato.imovelId ? { ...i, situacao: 'disponivel' as const } : i,
            ),
          }
        }),

      salvarContrato: (contrato) =>
        mudar((a) => ({
          ...a,
          contratos: a.contratos.map((c) => (c.id === contrato.id ? contrato : c)),
        })),

      /** Dar baixa cria o repasse: o dinheiro do proprietário segue junto. */
      baixarParcela: (id) =>
        mudar((a) => {
          const parcela = a.parcelas.find((p) => p.id === id)
          if (!parcela || parcela.status === 'paga') return a
          const contrato = a.contratos.find((c) => c.id === parcela.contratoId)
          if (!contrato) return a

          const hoje = hojeISO()
          const taxa = Math.round((parcela.valor * contrato.taxaAdministracao) / 100)
          const repasse: Repasse = {
            id: `rp-${parcela.id.slice(3)}`,
            contratoId: contrato.id,
            competencia: parcela.competencia,
            valorAluguel: parcela.valor,
            valorTaxa: taxa,
            valorRepassado: parcela.valor - taxa,
            status: 'previsto',
            pagoEm: null,
          }

          return {
            ...a,
            parcelas: a.parcelas.map((p): Parcela =>
              p.id === id ? { ...p, status: 'paga', pagoEm: hoje } : p,
            ),
            repasses: [repasse, ...a.repasses.filter((r) => r.id !== repasse.id)],
          }
        }),

      reabrirParcela: (id) =>
        mudar((a) => {
          const parcela = a.parcelas.find((p) => p.id === id)
          if (!parcela) return a
          const vencida = parcela.vencimento < hojeISO()
          return {
            ...a,
            parcelas: a.parcelas.map((p): Parcela =>
              p.id === id
                ? { ...p, status: vencida ? 'atrasada' : 'aberta', pagoEm: null }
                : p,
            ),
            repasses: a.repasses.filter((r) => r.id !== `rp-${parcela.id.slice(3)}`),
          }
        }),

      pagarRepasse: (id) =>
        mudar((a) => ({
          ...a,
          repasses: a.repasses.map((r) =>
            r.id === id ? { ...r, status: 'pago' as const, pagoEm: hojeISO() } : r,
          ),
        })),

      receberComissao: (id) =>
        mudar((a) => ({
          ...a,
          comissoes: a.comissoes.map((c) =>
            c.id === id ? { ...c, status: 'recebida' as const, recebidaEm: hojeISO() } : c,
          ),
        })),

      /* ---------------- caixa ---------------- */

      novoLancamento: (parcial) => {
        const hoje = hojeISO()
        const lancamento: Lancamento = {
          id: novoId('lc'),
          tipo: 'saida',
          data: hoje,
          vencimento: '',
          valor: 0,
          categoria: 'outra-saida',
          descricao: '',
          forma: 'pix',
          imovelId: '',
          pessoaId: '',
          corretorId: '',
          fixo: false,
          observacao: '',
          criadoEm: hoje,
          ativo: true,
          ...parcial,
        }
        mudar((a) => ({ ...a, lancamentos: [lancamento, ...a.lancamentos] }))
        return lancamento
      },

      salvarLancamento: (lancamento) =>
        mudar((a) => ({
          ...a,
          lancamentos: a.lancamentos.map((l) => (l.id === lancamento.id ? lancamento : l)),
        })),

      apagarLancamento: (id) =>
        mudar((a) => ({
          ...a,
          lancamentos: a.lancamentos.map((l) => (l.id === id ? { ...l, ativo: false } : l)),
        })),

      /**
       * A conta fixa do mês seguinte, sem digitar de novo. Nunca cai no
       * futuro: lançamento é dinheiro que já andou, então a cópia para
       * em hoje se o mês seguinte ainda não chegou.
       */
      repetirLancamento: (id) =>
        mudar((a) => {
          const original = a.lancamentos.find((l) => l.id === id)
          if (!original) return a
          const hoje = hojeISO()
          // A conta a vencer repete o vencimento e continua em aberto; a
          // que já foi paga repete a data, sem nunca cair no futuro.
          const copia: Lancamento = original.data
            ? {
                ...original,
                id: novoId('lc'),
                data: somarMesesISO(original.data, 1) > hoje ? hoje : somarMesesISO(original.data, 1),
                criadoEm: hoje,
              }
            : {
                ...original,
                id: novoId('lc'),
                vencimento: somarMesesISO(original.vencimento, 1),
                criadoEm: hoje,
              }
          return { ...a, lancamentos: [copia, ...a.lancamentos] }
        }),

      baixarConta: (id) =>
        mudar((a) => ({
          ...a,
          lancamentos: a.lancamentos.map((l) =>
            l.id === id && !l.data ? { ...l, data: hojeISO() } : l,
          ),
        })),

      reabrirConta: (id) =>
        mudar((a) => ({
          ...a,
          lancamentos: a.lancamentos.map((l) =>
            // Sem vencimento não há conta para onde voltar.
            l.id === id && l.vencimento ? { ...l, data: '' } : l,
          ),
        })),

      /* ---------------- aparência ---------------- */
      salvarAparencia: (aparencia) => mudar((a) => ({ ...a, aparencia })),

      restaurarDemonstracao: () => {
        try {
          window.localStorage.removeItem(CHAVE)
        } catch {
          /* ignora */
        }
        definir(EXEMPLOS)
      },
    }
  }, [guardar])

  const caixa = useMemo<Caixa>(() => ({ dados, acoes, carregado }), [dados, acoes, carregado])

  return <Contexto.Provider value={caixa}>{children}</Contexto.Provider>
}

/** Os dados crus, sem corte de permissão. Use `usePainel()` nas telas do painel. */
export function useArmazem(): Caixa {
  const caixa = useContext(Contexto)
  if (!caixa) throw new Error('useArmazem precisa estar dentro de <ProvedorDados>')
  return caixa
}
