'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bloco, Numeros } from '@/components/painel/Tela'
import FichaLancamento from '@/components/painel/FichaLancamento'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import { Barras, Numero } from '@/components/base/graficos'
import { usePainel } from '@/lib/dados/painel'
import {
  CATEGORIAS,
  filtrar,
  movimentos,
  nomeCategoria,
  paraCSV,
  porCategoria,
  totais,
} from '@/lib/caixa'
import type { Movimento, Peneira } from '@/lib/caixa'
import {
  competenciaCurta,
  hojeISO,
  competenciaPorExtenso,
  dataCurta,
  plural,
  reais,
  somarDias,
  somarMeses,
  valorCurto,
} from '@/lib/formato'
import type { Lancamento, TipoLancamento } from '@/lib/tipos'

type Periodo = 'mes' | 'trimestre' | 'ano' | 'tudo'

const PERIODOS: Array<{ id: Periodo; nome: string }> = [
  { id: 'mes', nome: 'Mês escolhido' },
  { id: 'trimestre', nome: 'Últimos 3 meses' },
  { id: 'ano', nome: 'Este ano' },
  { id: 'tudo', nome: 'Desde o começo' },
]

const ORIGEM: Record<Movimento['origem'], { nome: string; dica: string }> = {
  manual: { nome: 'digitado', dica: 'Lançado à mão aqui no caixa.' },
  comissao: { nome: 'venda', dica: 'Nasceu da venda registrada em Negócios.' },
  'comissao-corretor': {
    nome: 'venda',
    dica: 'A parte do corretor na comissão. Sai junto com o recebimento.',
  },
  taxa: { nome: 'aluguel', dica: 'Taxa de administração, do carnê dado baixa em Locação.' },
  repasse: { nome: 'aluguel', dica: 'Repasse pago ao proprietário, em Locação.' },
}

/**
 * O caixa: a planilha do escritório dentro do sistema.
 *
 * Numa lista só, o que foi digitado à mão e o que as outras telas já
 * sabem. O que veio de outra tela não se edita aqui — a linha leva para
 * onde ela nasceu. Assim o caixa fecha sem ninguém lançar a mesma venda
 * duas vezes, que é como a planilha erra.
 */
export default function Caixa({
  mes,
  meses,
  aoTrocarMes,
  pedidoNovo,
}: {
  /** O mês escolhido, o mesmo do resumo: trocar aqui muda lá. */
  mes: string
  meses: string[]
  aoTrocarMes: (mes: string) => void
  pedidoNovo: number
}) {
  const { dados } = usePainel()
  const navegar = useRouter()

  const [periodo, definirPeriodo] = useState<Periodo>('mes')
  const [tipo, definirTipo] = useState<Peneira['tipo']>('tudo')
  const [categoria, definirCategoria] = useState('')
  const [busca, definirBusca] = useState('')
  const [ladoDoGrafico, verLado] = useState<TipoLancamento>('saida')
  const [emEdicao, editar] = useState<Lancamento | null>(null)
  const [abrindoNovo, abrirNovo] = useState(false)

  // O botão de lançar fica no alto da tela, com os outros botões
  // principais do painel. Cada clique lá manda um pedido para cá.
  useEffect(() => {
    if (pedidoNovo > 0) abrirNovo(true)
  }, [pedidoNovo])

  const todos = useMemo(() => movimentos(dados), [dados])

  /** De quando até quando, em datas. O mês corrente para em hoje. */
  const janela = useMemo(() => {
    const primeiro = `${mes}-01`
    const fimDoMes = somarDias(somarMeses(primeiro, 1), -1)
    if (periodo === 'mes') return { de: primeiro, ate: fimDoMes }
    if (periodo === 'trimestre') return { de: somarMeses(primeiro, -2), ate: fimDoMes }
    if (periodo === 'ano') return { de: `${mes.slice(0, 4)}-01-01`, ate: `${mes.slice(0, 4)}-12-31` }
    return { de: '0001-01-01', ate: '9999-12-31' }
  }, [mes, periodo])

  const peneira: Peneira = { ...janela, tipo, categoria, busca }

  const lista = useMemo(() => filtrar(todos, peneira), [todos, peneira])

  /**
   * Dois totais, de propósito: os números do alto são do **período**
   * inteiro e não se mexem com a busca — senão "sobrou" viraria o saldo
   * de uma palavra digitada. O rodapé da tabela soma o que está na tela.
   */
  const soma = useMemo(
    () => totais(filtrar(todos, { ...janela, tipo: 'tudo', categoria: '', busca: '' })),
    [todos, janela],
  )

  const somaNaTela = useMemo(() => totais(lista), [lista])

  const filtrando = busca.trim() !== '' || categoria !== '' || tipo !== 'tudo'

  /**
   * Mesma janela, um mês atrás — e, no mês corrente, só até o mesmo dia.
   * Comparar dezessete dias contra trinta acusaria uma queda que não
   * houve, e um salto que também não.
   */
  const somaAnterior = useMemo(() => {
    if (periodo !== 'mes') return null
    const hoje = hojeISO()
    const corrente = mes === hoje.slice(0, 7)
    const primeiro = somarMeses(`${mes}-01`, -1)
    const ate = corrente
      ? `${primeiro.slice(0, 8)}${hoje.slice(8, 10)}`
      : somarDias(somarMeses(primeiro, 1), -1)
    return {
      ...totais(
        filtrar(todos, { de: primeiro, ate, tipo: 'tudo', categoria: '', busca: '' }),
      ),
      contra: corrente
        ? `que o mês passado até o dia ${Number(hoje.slice(8, 10))}`
        : 'que o mês anterior',
    }
  }, [todos, mes, periodo])

  /** O gráfico lê um lado de cada vez: somar entrada com saída não diz nada. */
  const grafico = useMemo(
    () =>
      porCategoria(filtrar(todos, { ...peneira, tipo: ladoDoGrafico }), ladoDoGrafico),
    [todos, peneira, ladoDoGrafico],
  )

  const fixoNoPeriodo = useMemo(
    () =>
      lista
        .filter((m) => m.lancamento?.fixo && m.tipo === 'saida')
        .reduce((s, m) => s + m.valor, 0),
    [lista],
  )

  /** As categorias que aparecem no período: filtro que oferece o que não existe é ruído. */
  const categoriasUsadas = useMemo(() => {
    const presentes = new Set(filtrar(todos, { ...peneira, categoria: '' }).map((m) => m.categoriaId))
    return CATEGORIAS.filter((c) => presentes.has(c.id))
  }, [todos, peneira])

  /** Clicar na linha vai aonde ela mora: a ficha, se foi digitada; a tela
      que a criou, se veio de Negócios ou de Locação. */
  const abrir = (m: Movimento) => {
    if (m.lancamento) editar(m.lancamento)
    else if (m.destino) navegar.push(m.destino)
  }

  const baixarCSV = () => {
    // \uFEFF é o que faz o Excel brasileiro entender o acento.
    const arquivo = new Blob(['\uFEFF' + paraCSV(lista)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(arquivo)
    const link = document.createElement('a')
    link.href = url
    link.download = `caixa-${mes}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const periodoPorExtenso =
    periodo === 'mes'
      ? competenciaPorExtenso(mes)
      : periodo === 'trimestre'
        ? `${competenciaCurta(somarMeses(`${mes}-01`, -2).slice(0, 7))} a ${competenciaCurta(mes)}`
        : periodo === 'ano'
          ? mes.slice(0, 4)
          : 'todo o período'

  return (
    <>
      <Numeros>
        <Numero
          rotulo="Entrou"
          valor={valorCurto(soma.entrou)}
          atual={somaAnterior ? soma.entrou : undefined}
          anterior={somaAnterior?.entrou}
          contra={somaAnterior?.contra}
          rodape={somaAnterior ? undefined : periodoPorExtenso}
          dica="Comissão de venda, taxa de administração e tudo que você lançou como entrada."
        />
        <Numero
          rotulo="Saiu"
          valor={valorCurto(soma.saiu)}
          atual={somaAnterior ? soma.saiu : undefined}
          anterior={somaAnterior?.saiu}
          contra={somaAnterior?.contra}
          subirEBom={false}
          rodape={somaAnterior ? undefined : periodoPorExtenso}
          dica="Despesa do escritório, comissão do corretor e repasse ao proprietário."
        />
        <Numero
          rotulo="Sobrou"
          valor={valorCurto(soma.sobrou)}
          atual={somaAnterior ? soma.sobrou : undefined}
          anterior={somaAnterior?.sobrou}
          contra={somaAnterior?.contra}
          rodape={
            somaAnterior
              ? undefined
              : soma.entrou > 0
                ? `${Math.round((soma.sobrou / soma.entrou) * 100)}% do que entrou`
                : undefined
          }
          dica="O que entrou menos o que saiu. É este número que a planilha nunca fecha."
        />
        <Numero
          rotulo="Conta fixa"
          valor={valorCurto(fixoNoPeriodo)}
          rodape="sala, internet, contador"
          dica="As despesas marcadas como 'repete todo mês'. É o chão que o mês precisa cobrir antes de dar lucro."
        />
      </Numeros>

      {/* ---------- a peneira ---------- */}
      <div className="filtros">
        <label className="busca">
          <Icone nome="busca" tamanho={16} />
          <input
            value={busca}
            onChange={(e) => definirBusca(e.target.value)}
            placeholder="Descrição, pessoa ou categoria"
            aria-label="Procurar no caixa"
          />
        </label>

        <select
          className="filtro-select"
          value={mes}
          onChange={(e) => aoTrocarMes(e.target.value)}
          aria-label="Mês"
          disabled={periodo === 'tudo'}
        >
          {meses.map((m) => (
            <option key={m} value={m}>
              {competenciaPorExtenso(m)}
            </option>
          ))}
        </select>

        <select
          className="filtro-select"
          value={periodo}
          onChange={(e) => definirPeriodo(e.target.value as Periodo)}
          aria-label="Período"
        >
          {PERIODOS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>

        <select
          className="filtro-select"
          value={categoria}
          onChange={(e) => definirCategoria(e.target.value)}
          aria-label="Categoria"
        >
          <option value="">Todas as categorias</option>
          {categoriasUsadas.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>

        <div className="pilulas">
          {(['tudo', 'entrada', 'saida'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`pilula${tipo === t ? ' ativa' : ''}`}
              onClick={() => definirTipo(t)}
            >
              {t === 'tudo' ? 'Tudo' : t === 'entrada' ? 'Entradas' : 'Saídas'}
            </button>
          ))}
        </div>
      </div>

      <div className="grade">
        <Bloco
          className="col-8"
          titulo={`Lançamentos · ${periodoPorExtenso}`}
          icone="dinheiro"
          dica="Tudo que entrou e saiu, do mais novo para o mais velho. O que veio de outra tela aparece aqui, mas se edita lá."
          acao={
            <span className="bloco-acao-grupo nao-imprime">
              <span className="bloco-valor">{plural(lista.length, 'linha', 'linhas')}</span>
              <button
                type="button"
                className="botao limpo pequeno"
                onClick={baixarCSV}
                disabled={lista.length === 0}
                data-dica="Baixa o que está na tela como planilha, do jeito que o Excel e o contador abrem."
              >
                <Icone nome="seta-baixo" tamanho={14} />
                Planilha
              </button>
            </span>
          }
        >
          {lista.length === 0 ? (
            <Vazio
              icone="dinheiro"
              titulo="Nada neste filtro"
              linha="Troque o período ou limpe a busca."
            />
          ) : (
            <div className="tabela-rolo">
              <table className="tabela caixa-tabela">
                <thead>
                  <tr>
                    <th scope="col">Dia</th>
                    <th scope="col">O que foi</th>
                    <th scope="col">Categoria</th>
                    <th scope="col" className="direita">
                      Valor
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((m) => (
                    <tr
                      key={m.id}
                      className={`${m.tipo === 'entrada' ? 'entrou' : 'saiu'} clicavel`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${m.descricao}, ${reais(m.valor)}`}
                      onClick={() => abrir(m)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          abrir(m)
                        }
                      }}
                    >
                      <td data-rotulo="Dia" className="caixa-dia">
                        {dataCurta(m.data)}
                      </td>
                      <td data-rotulo="O que foi">
                        <span className="caixa-descricao">
                          {m.descricao}
                          {m.lancamento?.fixo && (
                            <i className="etiqueta miuda" data-dica="Repete todo mês.">
                              fixo
                            </i>
                          )}
                        </span>
                        {m.quem && <small className="caixa-quem">{m.quem}</small>}
                      </td>
                      <td data-rotulo="Categoria">
                        <span className="caixa-categoria">{nomeCategoria(m.categoriaId)}</span>
                        <span className="caixa-origem" data-dica={ORIGEM[m.origem].dica}>
                          <Icone
                            nome={m.origem === 'manual' ? 'lapis' : 'seta-direita'}
                            tamanho={12}
                          />
                          {ORIGEM[m.origem].nome}
                        </span>
                      </td>
                      <td data-rotulo="Valor" className="direita caixa-valor">
                        {m.tipo === 'entrada' ? '+' : '−'} {reais(m.valor)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* O total fica fora da área que rola: conferir saldo não pode
              depender de chegar ao fim da lista. E ele ignora a peneira de
              tipo — "sobrou" com só as entradas na tela seria mentira. */}
          {lista.length > 0 && (
            <div className="caixa-total">
              <span>
                {filtrando
                  ? `Soma do que está na tela · ${plural(lista.length, 'linha', 'linhas')}`
                  : `Entrou menos saiu em ${periodoPorExtenso}`}
              </span>
              <span className="caixa-total-partes">
                + {reais(somaNaTela.entrou)} · − {reais(somaNaTela.saiu)}
              </span>
              <b className={somaNaTela.sobrou < 0 ? 'negativo' : ''}>{reais(somaNaTela.sobrou)}</b>
            </div>
          )}
        </Bloco>

        {/* Um bloco só, com as duas leituras. Dois blocos deixariam o das
            entradas quase vazio — são três ou quatro categorias — e um
            cartão com buraco no meio é pior que um botão a mais. */}
        <Bloco
          className="col-4 estica"
          titulo={ladoDoGrafico === 'saida' ? 'Para onde foi' : 'De onde veio'}
          icone="grafico"
          dica="O período somado por categoria. Repasse ao proprietário é dinheiro de terceiro: passa pela conta, nunca foi seu."
          acao={
            <span className="pilulas nao-imprime">
              <button
                type="button"
                className={`pilula${ladoDoGrafico === 'saida' ? ' ativa' : ''}`}
                onClick={() => verLado('saida')}
              >
                Saiu
              </button>
              <button
                type="button"
                className={`pilula${ladoDoGrafico === 'entrada' ? ' ativa' : ''}`}
                onClick={() => verLado('entrada')}
              >
                Entrou
              </button>
            </span>
          }
        >
          {grafico.length === 0 ? (
            <Vazio
              icone="grafico"
              titulo={ladoDoGrafico === 'saida' ? 'Nenhuma saída no período' : 'Nenhuma entrada no período'}
            />
          ) : (
            <Barras
              itens={grafico.slice(0, 9).map((c) => ({
                rotulo: c.nome,
                valor: c.valor,
                cor: ladoDoGrafico === 'entrada' ? 'var(--ok)' : undefined,
                dica: `${c.nome}: ${reais(c.valor)} em ${periodoPorExtenso}.`,
              }))}
              formatar={valorCurto}
            />
          )}
        </Bloco>
      </div>

      <p className="nota">
        O que você digita fica só aqui. O que veio de Negócios e de Locação aparece junto, mas
        continua sendo editado lá — nenhuma venda é lançada duas vezes. A planilha do contador sai
        em <b>Planilha</b>, com o filtro que estiver na tela.
      </p>

      {(abrindoNovo || emEdicao) && (
        <FichaLancamento
          lancamento={emEdicao}
          aoFechar={() => {
            abrirNovo(false)
            editar(null)
          }}
        />
      )}
    </>
  )
}
