'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bloco, Numeros } from '@/components/painel/Tela'
import FichaLancamento from '@/components/painel/FichaLancamento'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import { Numero } from '@/components/base/graficos'
import { usePainel } from '@/lib/dados/painel'
import { contas, nomeCategoria, prazoDe, somarContas } from '@/lib/caixa'
import type { Conta, Prazo } from '@/lib/caixa'
import {
  dataCurta,
  diferencaDias,
  hojeISO,
  plural,
  reais,
  somarDias,
  valorCurto,
} from '@/lib/formato'
import type { Lancamento, TipoLancamento } from '@/lib/tipos'

type Horizonte = 30 | 60 | 90 | 0

const HORIZONTES: Array<{ id: Horizonte; nome: string }> = [
  { id: 30, nome: 'Vencidas e 30 dias' },
  { id: 60, nome: 'Vencidas e 60 dias' },
  { id: 90, nome: 'Vencidas e 90 dias' },
  { id: 0, nome: 'Tudo que está marcado' },
]

const GRUPO: Record<Prazo, string> = {
  vencida: 'Vencidas',
  semana: 'Vencem nos próximos 7 dias',
  depois: 'Depois disso',
}

const ORIGEM: Record<Conta['origem'], string> = {
  manual: 'digitado',
  comissao: 'venda',
  'comissao-corretor': 'venda',
  taxa: 'aluguel',
  repasse: 'aluguel',
}

/**
 * O que ainda vai vencer, dos dois lados.
 *
 * Esta é a outra metade da planilha: a de cima guarda o que já andou, a
 * de baixo guarda o que vai acontecer. Sem ela o dono só descobre a
 * conta no dia em que o boleto vence — ou depois.
 *
 * As contas digitadas recebem baixa aqui mesmo e viram linha do caixa.
 * As que nasceram em Locação e em Negócios continuam sendo baixadas lá,
 * onde moram o carnê e a venda.
 */
export default function Contas({ pedidoNovo }: { pedidoNovo: number }) {
  const { dados } = usePainel()
  const navegar = useRouter()
  const hoje = hojeISO()

  const [tipo, definirTipo] = useState<TipoLancamento | 'tudo'>('tudo')
  const [horizonte, definirHorizonte] = useState<Horizonte>(30)
  const [emEdicao, editar] = useState<Lancamento | null>(null)
  const [abrindoNovo, abrirNovo] = useState(false)

  useEffect(() => {
    if (pedidoNovo > 0) abrirNovo(true)
  }, [pedidoNovo])

  const todas = useMemo(() => contas(dados), [dados])

  const lista = useMemo(() => {
    const limite = horizonte ? somarDias(hoje, horizonte) : '9999-12-31'
    return todas.filter(
      (c) => c.vencimento <= limite && (tipo === 'tudo' || c.tipo === tipo),
    )
  }, [todas, horizonte, tipo, hoje])

  /** Os números do alto não seguem a peneira: são a situação, não a vista. */
  const vencidas = useMemo(() => todas.filter((c) => prazoDe(c, hoje) === 'vencida'), [todas, hoje])
  const daSemana = useMemo(() => todas.filter((c) => prazoDe(c, hoje) === 'semana'), [todas, hoje])

  const aPagarVencido = somarContas(vencidas, 'saida')
  const aReceberVencido = somarContas(vencidas, 'entrada')
  const aPagarSemana = somarContas(daSemana, 'saida')
  const aReceberSemana = somarContas(daSemana, 'entrada')

  /** O que sobra se tudo que está na tela for pago e recebido. */
  const sobra = somarContas(lista, 'entrada') - somarContas(lista, 'saida')

  const grupos = useMemo(() => {
    const mapa = new Map<Prazo, Conta[]>([
      ['vencida', []],
      ['semana', []],
      ['depois', []],
    ])
    lista.forEach((c) => mapa.get(prazoDe(c, hoje))!.push(c))
    return [...mapa.entries()].filter(([, itens]) => itens.length > 0)
  }, [lista, hoje])

  const abrir = (c: Conta) => {
    if (c.lancamento) editar(c.lancamento)
    else if (c.destino) navegar.push(c.destino)
  }

  /** "venceu há 5 dias", "vence hoje", "em 3 dias". */
  const quando = (c: Conta) => {
    const dias = diferencaDias(hoje, c.vencimento)
    if (dias < 0) return `venceu há ${plural(-dias, 'dia', 'dias')}`
    if (dias === 0) return 'vence hoje'
    if (c.estimado) return `previsto para ${plural(dias, 'dia', 'dias')}`
    return `em ${plural(dias, 'dia', 'dias')}`
  }

  return (
    <>
      <Numeros>
        <Numero
          rotulo="Vencido a pagar"
          valor={valorCurto(aPagarVencido)}
          rodape={
            aPagarVencido === 0
              ? 'nada vencido'
              : plural(vencidas.filter((c) => c.tipo === 'saida').length, 'conta', 'contas')
          }
          dica="Contas da corretora com a data passada, somadas. Repasse de aluguel entra aqui: é dinheiro do proprietário parado na sua conta."
        />
        <Numero
          rotulo="A pagar em 7 dias"
          valor={valorCurto(aPagarSemana)}
          rodape={plural(daSemana.filter((c) => c.tipo === 'saida').length, 'conta', 'contas')}
          dica="O que vence desta semana. É o número que decide se dá para comprar a placa hoje."
        />
        <Numero
          rotulo="A receber em 7 dias"
          valor={valorCurto(aReceberSemana)}
          rodape={plural(daSemana.filter((c) => c.tipo === 'entrada').length, 'conta', 'contas')}
          dica="Aluguel e comissão com data nos próximos sete dias."
        />
        <Numero
          rotulo="Vencido a receber"
          valor={valorCurto(aReceberVencido)}
          rodape={
            aReceberVencido === 0
              ? 'ninguém devendo'
              : plural(vencidas.filter((c) => c.tipo === 'entrada').length, 'conta', 'contas')
          }
          subirEBom={false}
          href="/painel/locacao"
          dica="O que já era para ter entrado e não entrou — quase sempre aluguel atrasado."
        />
      </Numeros>

      <div className="filtros">
        <select
          className="filtro-select"
          value={horizonte}
          onChange={(e) => definirHorizonte(Number(e.target.value) as Horizonte)}
          aria-label="Até quando"
        >
          {HORIZONTES.map((h) => (
            <option key={h.id} value={h.id}>
              {h.nome}
            </option>
          ))}
        </select>

        <div className="pilulas">
          {(['tudo', 'saida', 'entrada'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`pilula${tipo === t ? ' ativa' : ''}`}
              onClick={() => definirTipo(t)}
            >
              {t === 'tudo' ? 'Tudo' : t === 'saida' ? 'A pagar' : 'A receber'}
            </button>
          ))}
        </div>
      </div>

      <div className="grade">
        <Bloco
          className="col-12"
          titulo="Contas a vencer"
          icone="agenda"
          dica="Digitadas e derivadas, na mesma agenda: a conta de luz que você lançou, o aluguel que o inquilino ainda não pagou, o repasse que a casa ainda não devolveu e a comissão que ainda não caiu."
          acao={
            <span className="bloco-valor">{plural(lista.length, 'conta', 'contas')}</span>
          }
        >
          {lista.length === 0 ? (
            <Vazio
              icone="certo"
              titulo="Nada a vencer neste prazo"
              linha="Aumente o prazo ou lance uma conta nova."
            />
          ) : (
            <div className="tabela-rolo">
              <table className="tabela caixa-tabela">
                <thead>
                  <tr>
                    <th scope="col">Vence</th>
                    <th scope="col">O que é</th>
                    <th scope="col">Categoria</th>
                    <th scope="col" className="direita">
                      Valor
                    </th>
                  </tr>
                </thead>
                {grupos.map(([prazo, itens]) => (
                  <tbody key={prazo}>
                    <tr className={`tabela-grupo ${prazo}`}>
                      <th colSpan={3} scope="colgroup">
                        {GRUPO[prazo]}
                      </th>
                      {/* Os dois lados separados, nunca o saldo: num grupo
                          vencido, "+R$ 3.920" esconderia que há R$ 480 de
                          conta atrasada embaixo de um aluguel a receber. */}
                      <th className="direita">
                        <span className="grupo-somas">
                          {somarContas(itens, 'saida') > 0 && (
                            <span>− {reais(somarContas(itens, 'saida'))}</span>
                          )}
                          {somarContas(itens, 'entrada') > 0 && (
                            <span className="ganho">+ {reais(somarContas(itens, 'entrada'))}</span>
                          )}
                        </span>
                      </th>
                    </tr>
                    {itens.map((c) => (
                      <tr
                        key={c.id}
                        className={`${c.tipo === 'entrada' ? 'entrou' : 'saiu'} clicavel`}
                        tabIndex={0}
                        role="button"
                        aria-label={`${c.descricao}, ${reais(c.valor)}, ${quando(c)}`}
                        onClick={() => abrir(c)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            abrir(c)
                          }
                        }}
                      >
                        <td data-rotulo="Vence" className="caixa-dia">
                          {dataCurta(c.vencimento)}
                          <small className={prazo === 'vencida' ? 'prazo-estourado' : 'prazo'}>
                            {quando(c)}
                          </small>
                        </td>
                        <td data-rotulo="O que é">
                          <span className="caixa-descricao">{c.descricao}</span>
                          {c.quem && <small className="caixa-quem">{c.quem}</small>}
                        </td>
                        <td data-rotulo="Categoria">
                          <span className="caixa-categoria">{nomeCategoria(c.categoriaId)}</span>
                          <span className="caixa-origem">
                            <Icone
                              nome={c.origem === 'manual' ? 'lapis' : 'seta-direita'}
                              tamanho={12}
                            />
                            {ORIGEM[c.origem]}
                          </span>
                        </td>
                        <td data-rotulo="Valor" className="direita caixa-valor">
                          {c.tipo === 'entrada' ? '+' : '−'} {reais(c.valor)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          )}

          {lista.length > 0 && (
            <div className="caixa-total">
              <span>Se tudo isto for pago e recebido</span>
              <span className="caixa-total-partes">
                + {reais(somarContas(lista, 'entrada'))} · − {reais(somarContas(lista, 'saida'))}
              </span>
              <b className={sobra < 0 ? 'negativo' : ''}>{reais(sobra)}</b>
            </div>
          )}
        </Bloco>
      </div>

      <p className="nota">
        A conta digitada recebe baixa aqui: clique nela e diga que pagou. As que nasceram em
        Locação e em Negócios continuam sendo baixadas lá, onde moram o carnê e a venda — clicar
        leva você até elas.
      </p>

      {(abrindoNovo || emEdicao) && (
        <FichaLancamento
          lancamento={emEdicao}
          comoConta={abrindoNovo}
          aoFechar={() => {
            abrirNovo(false)
            editar(null)
          }}
        />
      )}
    </>
  )
}
