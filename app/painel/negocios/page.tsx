'use client'

import { useMemo, useState } from 'react'
import Tela, { Numeros } from '@/components/painel/Tela'
import FichaNegocio, { CAMINHO, EXPLICA_ETAPA, NOME_ETAPA } from '@/components/painel/FichaNegocio'
import Folha from '@/components/base/Folha'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import ListaQueRecolhe from '@/components/base/ListaQueRecolhe'
import { Numero } from '@/components/base/graficos'
import { usePainel } from '@/lib/dados/painel'
import {
  competenciaDe,
  diferencaDias,
  hojeISO,
  iniciais,
  plural,
  quando,
  reais,
  somarMeses,
  valorCurto,
} from '@/lib/formato'
import { negociosFechadosEm } from '@/lib/consultas'
import type { EtapaNegocio, Negocio } from '@/lib/tipos'

type Visao = 'funil' | 'lista'

export default function TelaNegocios() {
  const { dados, tudo, acoes, pode, membro } = usePainel()
  const [visao, definirVisao] = useState<Visao>('funil')
  const [busca, definirBusca] = useState('')
  const [corretorFiltro, definirCorretor] = useState('')
  const [aberto, abrir] = useState<string | null>(null)
  const [criando, criar] = useState(false)
  const [abertas, expandir] = useState<Partial<Record<EtapaNegocio, boolean>>>({})

  const hoje = hojeISO()
  const mes = competenciaDe(hoje)

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const nomeDe = (id: string) => dados.pessoas.find((p) => p.id === id)?.nome ?? ''
    return dados.negocios
      .filter((n) => n.ativo)
      .filter((n) => !corretorFiltro || n.corretorId === corretorFiltro)
      .filter((n) => {
        if (!termo) return true
        const imovel = dados.imoveis.find((i) => i.id === n.imovelId)
        return (
          nomeDe(n.pessoaId).toLowerCase().includes(termo) ||
          (imovel?.titulo ?? '').toLowerCase().includes(termo) ||
          (imovel?.codigo ?? '').toLowerCase().includes(termo)
        )
      })
  }, [dados.negocios, dados.pessoas, dados.imoveis, busca, corretorFiltro])

  /**
   * O funil é o que está acontecendo. Venda de um ano atrás não é funil:
   * a coluna de fechados mostra os últimos 90 dias, e o resto fica na
   * lista e no financeiro.
   */
  const porEtapa = useMemo(() => {
    const mapa = new Map<EtapaNegocio, Negocio[]>()
    CAMINHO.forEach((e) => mapa.set(e, []))
    filtrados.forEach((n) => {
      if (n.etapa === 'perdido') return
      if (n.etapa === 'fechado' && diferencaDias(n.fechadoEm ?? '', hoje) > 90) return
      mapa.get(n.etapa)?.push(n)
    })
    mapa.forEach((coluna, etapa) =>
      coluna.sort((a, b) =>
        etapa === 'fechado'
          ? (b.fechadoEm ?? '').localeCompare(a.fechadoEm ?? '')
          : (b.valorProposta || 0) - (a.valorProposta || 0),
      ),
    )
    return mapa
  }, [filtrados, hoje])

  const fechadosEscondidos =
    filtrados.filter((n) => n.etapa === 'fechado').length - (porEtapa.get('fechado')?.length ?? 0)

  const abertos = filtrados.filter((n) => n.etapa !== 'fechado' && n.etapa !== 'perdido')
  const emProposta = abertos
    .filter((n) => n.etapa === 'proposta' || n.etapa === 'documentacao')
    .reduce((s, n) => s + n.valorProposta, 0)

  const fechadosMes = negociosFechadosEm(dados, mes)
  const fechadosMesPassado = negociosFechadosEm(dados, competenciaDe(somarMeses(hoje, -1)))
  const vendidoMes = fechadosMes.reduce((s, n) => s + n.valorFechado, 0)

  const comissaoPrevista = fechadosMes.reduce(
    (s, n) => s + Math.round((n.valorFechado * n.comissaoPercentual) / 100),
    0,
  )

  const lista = useMemo(
    () =>
      filtrados
        .slice()
        .sort((a, b) =>
          a.etapa === b.etapa
            ? b.abertoEm.localeCompare(a.abertoEm)
            : CAMINHO.indexOf(a.etapa) - CAMINHO.indexOf(b.etapa),
        ),
    [filtrados],
  )

  const negocioAberto = dados.negocios.find((n) => n.id === aberto) ?? null

  return (
    <Tela
      titulo="Negócios"
      linha={`${plural(abertos.length, 'negócio aberto', 'negócios abertos')} · ${reais(emProposta)} em proposta`}
      acoes={
        pode('gerir-negocio') && (
          <button type="button" className="botao" onClick={() => criar(true)}>
            <Icone nome="mais" tamanho={16} />
            Novo negócio
          </button>
        )
      }
    >
      <Numeros>
        <Numero rotulo="Abertos no funil" valor={String(abertos.length)} />
        <Numero
          rotulo="Em proposta"
          valor={valorCurto(emProposta)}
          dica="Soma das propostas em proposta e documentação. É o que pode virar comissão nas próximas semanas."
        />
        <Numero
          rotulo="Vendido no mês"
          valor={valorCurto(vendidoMes)}
          atual={fechadosMes.length}
          anterior={fechadosMesPassado.length}
          contra="negócios que o mês passado"
          rodape={plural(fechadosMes.length, 'venda fechada', 'vendas fechadas')}
        />
        {pode('ver-dinheiro') && (
          <Numero
            href="/painel/financeiro"
            rotulo="Comissão do mês"
            valor={valorCurto(comissaoPrevista)}
            dica="Comissão gerada pelas vendas fechadas neste mês, antes da divisão com o corretor."
          />
        )}
      </Numeros>

      <div className="filtros">
        <label className="busca">
          <Icone nome="busca" tamanho={17} />
          <input
            value={busca}
            onChange={(e) => definirBusca(e.target.value)}
            placeholder="Comprador, imóvel ou código"
            aria-label="Buscar negócio"
          />
        </label>

        {pode('ver-tudo') && (
          <select
            className="filtro-select"
            value={corretorFiltro}
            onChange={(e) => definirCorretor(e.target.value)}
            aria-label="Corretor"
          >
            <option value="">Toda a equipe</option>
            {tudo.membros
              .filter((m) => m.nivel !== 'atendimento')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
          </select>
        )}

        <div className="pilulas">
          <button
            type="button"
            className={`pilula${visao === 'funil' ? ' ativa' : ''}`}
            onClick={() => definirVisao('funil')}
          >
            <Icone nome="funil" tamanho={14} /> Funil
          </button>
          <button
            type="button"
            className={`pilula${visao === 'lista' ? ' ativa' : ''}`}
            onClick={() => definirVisao('lista')}
          >
            <Icone nome="menu" tamanho={14} /> Lista
          </button>
        </div>
      </div>

      {visao === 'funil' ? (
        <div className="funil">
          {CAMINHO.map((etapa) => {
            const coluna = porEtapa.get(etapa) ?? []
            const soma = coluna.reduce((s, n) => s + (n.valorFechado || n.valorProposta), 0)
            return (
              <section key={etapa} className="funil-coluna">
                <header>
                  <h2>
                    {etapa === 'fechado' ? 'Fechado' : NOME_ETAPA[etapa]}
                    <i
                      className="pista"
                      data-dica={
                        etapa === 'fechado'
                          ? `${EXPLICA_ETAPA.fechado} A coluna mostra os últimos 90 dias.`
                          : EXPLICA_ETAPA[etapa]
                      }
                    >
                      <Icone nome="info" tamanho={12} />
                    </i>
                  </h2>
                  <p>
                    <b>{coluna.length}</b>
                    {soma > 0 && <span>{valorCurto(soma)}</span>}
                  </p>
                </header>
                <div className="funil-cartoes">
                  {coluna.length === 0 ? (
                    <p className="funil-vazio">—</p>
                  ) : (
                    coluna
                      .slice(0, abertas[etapa] ? undefined : 7)
                      .map((n) => <Cartao key={n.id} negocio={n} aoAbrir={() => abrir(n.id)} />)
                  )}
                  {coluna.length > 7 && !abertas[etapa] && (
                    <button
                      type="button"
                      className="funil-mais"
                      onClick={() => expandir({ ...abertas, [etapa]: true })}
                    >
                      <Icone nome="seta-baixo" tamanho={13} />
                      mais {coluna.length - 7}
                    </button>
                  )}
                  {etapa === 'fechado' && fechadosEscondidos > 0 && (
                    <button
                      type="button"
                      className="funil-mais"
                      onClick={() => definirVisao('lista')}
                      data-dica="Vendas de mais de 90 dias. Elas continuam na lista e no financeiro."
                    >
                      + {fechadosEscondidos} antes disso
                    </button>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <section className="bloco">
          <div className="bloco-corpo justo">
            {lista.length === 0 ? (
              <Vazio
                icone="funil"
                titulo="Nenhum negócio"
                linha="Abra um a partir de um interessado que já visitou."
              />
            ) : (
              <ul className="linhas">
                <ListaQueRecolhe
                  itens={lista}
                  quantas={20}
                  nome="negócios"
                  feminino={false}
                  desenhar={(n) => {
                    const imovel = dados.imoveis.find((i) => i.id === n.imovelId)
                    const pessoa = dados.pessoas.find((p) => p.id === n.pessoaId)
                    const corretor = tudo.membros.find((m) => m.id === n.corretorId)
                    return (
                      <li key={n.id}>
                        <button type="button" className="linha" onClick={() => abrir(n.id)}>
                          <span className="linha-corpo">
                            <span className="linha-titulo">{pessoa?.nome ?? '—'}</span>
                            <span className="linha-apoio">
                              <span>
                                <Icone nome="casa" tamanho={13} />
                                {imovel?.titulo ?? 'Imóvel fora da sua carteira'}
                              </span>
                              {imovel && <span>{imovel.codigo}</span>}
                              <span>aberto {quando(n.abertoEm)}</span>
                            </span>
                          </span>
                          <span className="linha-fim">
                            <span
                              className={`etiqueta ${n.etapa === 'fechado' ? 'ok' : n.etapa === 'perdido' ? 'erro' : n.etapa === 'proposta' ? 'alerta' : ''}`}
                            >
                              {NOME_ETAPA[n.etapa].toLowerCase()}
                            </span>
                            <span className="linha-valor">
                              {reais(n.valorFechado || n.valorProposta || 0)}
                              <small>{n.valorFechado ? 'vendido' : 'proposta'}</small>
                            </span>
                            {corretor && (
                              <span
                                className="bolha"
                                style={{ background: corretor.cor }}
                                data-dica={corretor.nome}
                                data-lado="direita"
                              >
                                {iniciais(corretor.nome)}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    )
                  }}
                />
              </ul>
            )}
          </div>
        </section>
      )}

      <p className="nota">
        Registrar a venda não é só mudar a etapa: o imóvel sai do site como vendido e a comissão
        nasce no financeiro, já dividida entre a casa e o corretor. Uma conta só, num lugar só.
      </p>

      <FichaNegocio negocio={negocioAberto} aoFechar={() => abrir(null)} />

      <NovoNegocio
        aberta={criando}
        aoFechar={() => criar(false)}
        aoCriar={(imovelId, pessoaId, corretorId) => {
          const novo = acoes.novoNegocio({
            imovelId,
            pessoaId,
            corretorId: corretorId || (membro?.nivel === 'corretor' ? membro.id : ''),
            comissaoPercentual: dados.aparencia.comissaoVendaPadrao,
            divisaoCorretorPercentual: dados.aparencia.divisaoCorretorPadrao,
          })
          criar(false)
          abrir(novo.id)
        }}
      />
    </Tela>
  )
}

/* ------------------------------------------------------------------ *
 *  Cartão do funil
 * ------------------------------------------------------------------ */

function Cartao({ negocio, aoAbrir }: { negocio: Negocio; aoAbrir: () => void }) {
  const { dados, tudo } = usePainel()
  const imovel = dados.imoveis.find((i) => i.id === negocio.imovelId)
  const pessoa = dados.pessoas.find((p) => p.id === negocio.pessoaId)
  const corretor = tudo.membros.find((m) => m.id === negocio.corretorId)
  const parado = diferencaDias(negocio.abertoEm, hojeISO())
  const valor = negocio.valorFechado || negocio.valorProposta

  return (
    <button type="button" className="cartao-negocio" onClick={aoAbrir}>
      <span className="cartao-topo">
        <b>{pessoa?.nome ?? '—'}</b>
        {corretor && (
          <span
            className="bolha pequena"
            style={{ background: corretor.cor }}
            data-dica={corretor.nome}
            data-lado="esquerda"
          >
            {iniciais(corretor.nome)}
          </span>
        )}
      </span>
      <span className="cartao-imovel">{imovel?.titulo ?? 'Imóvel fora da sua carteira'}</span>
      <span className="cartao-pe">
        {valor > 0 ? <b>{reais(valor)}</b> : <i>sem valor ainda</i>}
        {negocio.etapa !== 'fechado' && negocio.etapa !== 'perdido' && parado > 20 && (
          <i className="pista" data-dica={`Aberto há ${parado} dias sem andar.`}>
            <Icone nome="relogio" tamanho={12} />
          </i>
        )}
      </span>
    </button>
  )
}

/* ------------------------------------------------------------------ *
 *  Abrir um negócio
 * ------------------------------------------------------------------ */

function NovoNegocio({
  aberta,
  aoFechar,
  aoCriar,
}: {
  aberta: boolean
  aoFechar: () => void
  aoCriar: (imovelId: string, pessoaId: string, corretorId: string) => void
}) {
  const { dados, tudo } = usePainel()
  const [imovelId, definirImovel] = useState('')
  const [pessoaId, definirPessoa] = useState('')
  const [corretorId, definirCorretor] = useState('')

  const imovel = dados.imoveis.find((i) => i.id === imovelId)

  /** Quem já visitou este imóvel vai primeiro: é de lá que sai a venda. */
  const pessoas = useMemo(() => {
    const visitaram = new Set(
      dados.visitas.filter((v) => v.imovelId === imovelId).map((v) => v.pessoaId),
    )
    return dados.pessoas
      .filter((p) => p.ativo)
      .sort((a, b) => {
        const va = visitaram.has(a.id) ? 0 : 1
        const vb = visitaram.has(b.id) ? 0 : 1
        return va === vb ? a.nome.localeCompare(b.nome) : va - vb
      })
      .map((p) => ({ ...p, visitou: visitaram.has(p.id) }))
  }, [dados.pessoas, dados.visitas, imovelId])

  return (
    <Folha
      aberta={aberta}
      aoFechar={aoFechar}
      largura="estreita"
      titulo="Novo negócio"
      linha="Um comprador, um imóvel. O resto se preenche na ficha."
      acoes={
        <>
          <button type="button" className="botao limpo" onClick={aoFechar}>
            Cancelar
          </button>
          <button
            type="button"
            className="botao"
            disabled={!imovelId || !pessoaId}
            onClick={() => aoCriar(imovelId, pessoaId, corretorId)}
          >
            Abrir
          </button>
        </>
      }
    >
      <div className="grade-campos">
        <label className="campo largo">
          <span>Imóvel</span>
          <select value={imovelId} onChange={(e) => definirImovel(e.target.value)}>
            <option value="">Escolha o imóvel</option>
            {dados.imoveis
              .filter((i) => i.ativo && i.finalidade === 'venda' && i.situacao !== 'vendido')
              .sort((a, b) => a.titulo.localeCompare(b.titulo))
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {i.codigo} · {i.titulo} — {reais(i.preco)}
                </option>
              ))}
          </select>
        </label>

        <label className="campo largo">
          <span>Comprador</span>
          <select value={pessoaId} onChange={(e) => definirPessoa(e.target.value)}>
            <option value="">Escolha a pessoa</option>
            {pessoas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.visitou ? '★ ' : ''}
                {p.nome}
              </option>
            ))}
          </select>
        </label>

        {imovelId && (
          <p className="nota largo">
            A estrela marca quem já visitou {imovel?.codigo}. Negócio que nasce de visita fecha mais.
          </p>
        )}

        <label className="campo largo">
          <span>Corretor</span>
          <select value={corretorId} onChange={(e) => definirCorretor(e.target.value)}>
            <option value="">Usar o corretor do imóvel</option>
            {tudo.membros
              .filter((m) => m.ativo && m.nivel !== 'atendimento')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
          </select>
        </label>
      </div>
    </Folha>
  )
}
