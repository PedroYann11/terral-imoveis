'use client'

import { useMemo, useState } from 'react'
import Tela, { Numeros } from '@/components/painel/Tela'
import FichaContrato from '@/components/painel/FichaContrato'
import Folha from '@/components/base/Folha'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import ListaQueRecolhe from '@/components/base/ListaQueRecolhe'
import { Numero } from '@/components/base/graficos'
import { usePainel } from '@/lib/dados/painel'
import {
  competenciaDe,
  data as formatarData,
  diferencaDias,
  hojeISO,
  iniciais,
  percentual,
  plural,
  reais,
  somarMeses,
  valorCurto,
} from '@/lib/formato'
import { taxaDoMes } from '@/lib/consultas'
import type { Contrato } from '@/lib/tipos'

type Peneira = 'ativos' | 'atraso' | 'vencendo' | 'reajuste' | 'encerrados'

export default function TelaLocacao() {
  const { dados, tudo, acoes, pode, membro } = usePainel()
  const [peneira, definirPeneira] = useState<Peneira>('ativos')
  const [busca, definirBusca] = useState('')
  const [aberto, abrir] = useState<string | null>(null)
  const [criando, criar] = useState(false)

  const hoje = hojeISO()
  const mes = competenciaDe(hoje)

  const atrasoPorContrato = useMemo(() => {
    const mapa = new Map<string, number>()
    dados.parcelas
      .filter((p) => p.status === 'atrasada')
      .forEach((p) => mapa.set(p.contratoId, (mapa.get(p.contratoId) ?? 0) + 1))
    return mapa
  }, [dados.parcelas])

  const contagem = useMemo(() => {
    const vivos = dados.contratos.filter((c) => c.ativo && c.status !== 'encerrado')
    const mesAtual = Number(mes.slice(5, 7))
    return {
      ativos: vivos.length,
      atraso: vivos.filter((c) => (atrasoPorContrato.get(c.id) ?? 0) > 0).length,
      vencendo: vivos.filter((c) => {
        const faltam = diferencaDias(hoje, c.fim)
        return faltam >= 0 && faltam <= 90
      }).length,
      reajuste: vivos.filter((c) => c.mesReajuste === mesAtual).length,
      encerrados: dados.contratos.filter((c) => c.status === 'encerrado').length,
    }
  }, [dados.contratos, atrasoPorContrato, hoje, mes])

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const mesAtual = Number(mes.slice(5, 7))
    return dados.contratos
      .filter((c) => c.ativo)
      .filter((c) => {
        const vivo = c.status !== 'encerrado'
        if (peneira === 'encerrados') return !vivo
        if (!vivo) return false
        if (peneira === 'atraso') return (atrasoPorContrato.get(c.id) ?? 0) > 0
        if (peneira === 'vencendo') {
          const faltam = diferencaDias(hoje, c.fim)
          return faltam >= 0 && faltam <= 90
        }
        if (peneira === 'reajuste') return c.mesReajuste === mesAtual
        return true
      })
      .filter((c) => {
        if (!termo) return true
        const imovel = dados.imoveis.find((i) => i.id === c.imovelId)
        const inquilino = dados.pessoas.find((p) => p.id === c.inquilinoId)
        return (
          (imovel?.titulo ?? '').toLowerCase().includes(termo) ||
          (imovel?.codigo ?? '').toLowerCase().includes(termo) ||
          (imovel?.bairro ?? '').toLowerCase().includes(termo) ||
          (inquilino?.nome ?? '').toLowerCase().includes(termo)
        )
      })
      .sort((a, b) => {
        const atrasoA = atrasoPorContrato.get(a.id) ?? 0
        const atrasoB = atrasoPorContrato.get(b.id) ?? 0
        return atrasoA === atrasoB ? b.aluguel - a.aluguel : atrasoB - atrasoA
      })
  }, [dados.contratos, dados.imoveis, dados.pessoas, peneira, busca, atrasoPorContrato, hoje, mes])

  const vivos = dados.contratos.filter((c) => c.ativo && c.status !== 'encerrado')
  const carteira = vivos.reduce((s, c) => s + c.aluguel, 0)

  /**
   * A taxa prevista é o que o mês rende se todo mundo pagar; a recebida é
   * o que já entrou. Comparar o mês pela metade com o mês passado inteiro
   * daria uma queda que não aconteceu — por isso aqui não há variação.
   */
  const taxaPrevista = vivos.reduce(
    (s, c) => s + Math.round((c.aluguel * c.taxaAdministracao) / 100),
    0,
  )
  const taxaRecebida = taxaDoMes(dados, mes)

  /** Atraso é tudo que venceu e não entrou, de qualquer mês. */
  const emAtraso = dados.parcelas.filter((p) => p.status === 'atrasada')
  const valorAtrasado = emAtraso.reduce((s, p) => s + p.valor, 0)

  const contratoAberto = dados.contratos.find((c) => c.id === aberto) ?? null
  const filtrando = busca !== '' || peneira !== 'ativos'

  return (
    <Tela
      titulo="Locação"
      linha={`${plural(vivos.length, 'contrato em vigor', 'contratos em vigor')} · ${reais(carteira)} de aluguel por mês`}
      acoes={
        pode('gerir-locacao') && (
          <button type="button" className="botao" onClick={() => criar(true)}>
            <Icone nome="mais" tamanho={16} />
            Novo contrato
          </button>
        )
      }
    >
      <Numeros>
        <Numero rotulo="Contratos em vigor" valor={String(vivos.length)} />
        <Numero
          rotulo="Aluguel administrado"
          valor={valorCurto(carteira)}
          dica="Soma dos aluguéis dos contratos em vigor. É o que passa pela corretora todo mês."
        />
        <Numero
          href="/painel/financeiro"
          rotulo="Taxa prevista no mês"
          valor={valorCurto(taxaPrevista)}
          rodape={`${reais(taxaRecebida)} já entraram`}
          dica="A parte da corretora se todos os aluguéis deste mês forem pagos. O rodapé é o que já caiu."
        />
        <Numero
          href="/painel/financeiro"
          rotulo="Em atraso"
          valor={valorCurto(valorAtrasado)}
          rodape={
            emAtraso.length === 0
              ? 'ninguém devendo'
              : `${plural(emAtraso.length, 'parcela vencida', 'parcelas vencidas')} · ${percentual((valorAtrasado / Math.max(1, carteira)) * 100, 0)} da carteira`
          }
          dica="Tudo que venceu e não entrou, de qualquer mês. Comparado a um mês de aluguel administrado."
        />
      </Numeros>

      <div className="filtros">
        <label className="busca">
          <Icone nome="busca" tamanho={17} />
          <input
            value={busca}
            onChange={(e) => definirBusca(e.target.value)}
            placeholder="Inquilino, imóvel, código ou bairro"
            aria-label="Buscar contrato"
          />
        </label>
      </div>

      <div className="pilulas" style={{ marginBottom: 'var(--e-4)' }}>
        {(
          [
            ['ativos', 'Em vigor'],
            ['atraso', 'Com atraso'],
            ['vencendo', 'Vencem em 90 dias'],
            ['reajuste', 'Reajuste no mês'],
            ['encerrados', 'Encerrados'],
          ] as Array<[Peneira, string]>
        ).map(([id, nome]) => (
          <button
            key={id}
            type="button"
            className={`pilula${peneira === id ? ' ativa' : ''}${id === 'atraso' && contagem.atraso > 0 ? ' urgente' : ''}`}
            onClick={() => definirPeneira(id)}
          >
            {nome}
            <b>{contagem[id]}</b>
          </button>
        ))}
      </div>

      <section className="bloco">
        <div className="bloco-corpo justo">
          {lista.length === 0 ? (
            <Vazio
              icone="contrato"
              titulo={filtrando ? 'Nenhum contrato aqui' : 'Nenhum contrato ainda'}
              linha={
                filtrando
                  ? 'Tente outro filtro ou outra busca.'
                  : 'Cadastre o primeiro contrato: o carnê do inquilino nasce junto.'
              }
            />
          ) : (
            <ul className="linhas">
              <ListaQueRecolhe
                itens={lista}
                quantas={15}
                nome="contratos"
                feminino={false}
                desenhar={(c) => {
                  const imovel = dados.imoveis.find((i) => i.id === c.imovelId)
                  const inquilino = dados.pessoas.find((p) => p.id === c.inquilinoId)
                  const corretor = tudo.membros.find((m) => m.id === c.corretorId)
                  const meses = atrasoPorContrato.get(c.id) ?? 0
                  const faltam = diferencaDias(hoje, c.fim)
                  return (
                    <li key={c.id}>
                      <button type="button" className="linha" onClick={() => abrir(c.id)}>
                        <span className="linha-corpo">
                          <span className="linha-titulo">{inquilino?.nome ?? '—'}</span>
                          <span className="linha-apoio">
                            <span>
                              <Icone nome="casa" tamanho={13} />
                              {imovel?.titulo ?? 'Imóvel fora da sua carteira'}
                            </span>
                            {imovel && <span>{imovel.codigo}</span>}
                            <span>vence dia {c.diaVencimento}</span>
                            <span>até {formatarData(c.fim)}</span>
                          </span>
                        </span>
                        <span className="linha-fim">
                          {meses > 0 && (
                            <span className="etiqueta erro">
                              {plural(meses, 'mês atrasado', 'meses atrasados')}
                            </span>
                          )}
                          {c.status === 'encerrado' ? (
                            <span className="etiqueta">encerrado</span>
                          ) : (
                            faltam >= 0 &&
                            faltam <= 90 && (
                              <span className="etiqueta alerta">vence em {faltam} dias</span>
                            )
                          )}
                          <span className="linha-valor">
                            {reais(c.aluguel)}
                            <small>
                              taxa de {percentual(c.taxaAdministracao, 0)} ·{' '}
                              {reais(Math.round((c.aluguel * c.taxaAdministracao) / 100))}
                            </small>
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

      <p className="nota">
        O carnê de cada inquilino está dentro do contrato, com uma linha por mês. Dar baixa numa
        parcela cria o repasse ao proprietário já com a taxa descontada — você não refaz a conta.
      </p>

      <FichaContrato contrato={contratoAberto} aoFechar={() => abrir(null)} />

      <NovoContrato
        aberta={criando}
        aoFechar={() => criar(false)}
        aoCriar={(novo) => {
          const criado = acoes.novoContrato({
            ...novo,
            corretorId: novo.corretorId || (membro?.nivel === 'corretor' ? membro.id : ''),
            taxaAdministracao: dados.aparencia.taxaAdministracaoPadrao,
          })
          criar(false)
          abrir(criado.id)
        }}
      />
    </Tela>
  )
}

/* ------------------------------------------------------------------ *
 *  Novo contrato
 * ------------------------------------------------------------------ */

function NovoContrato({
  aberta,
  aoFechar,
  aoCriar,
}: {
  aberta: boolean
  aoFechar: () => void
  aoCriar: (dados: Partial<Contrato>) => void
}) {
  const { dados, tudo } = usePainel()
  const hoje = hojeISO()
  const [imovelId, definirImovel] = useState('')
  const [inquilinoId, definirInquilino] = useState('')
  const [corretorId, definirCorretor] = useState('')
  const [aluguel, definirAluguel] = useState(0)
  const [diaVencimento, definirDia] = useState(10)
  const [inicio, definirInicio] = useState(hoje)
  const [meses, definirMeses] = useState(30)

  const imovel = dados.imoveis.find((i) => i.id === imovelId)
  const fim = somarMeses(inicio, meses)

  const escolherImovel = (id: string) => {
    definirImovel(id)
    const escolhido = dados.imoveis.find((i) => i.id === id)
    if (escolhido) {
      definirAluguel(escolhido.preco)
      definirCorretor(escolhido.corretorId)
    }
  }

  const pronto = Boolean(imovelId && inquilinoId && aluguel > 0)

  return (
    <Folha
      aberta={aberta}
      aoFechar={aoFechar}
      largura="media"
      titulo="Novo contrato de locação"
      linha="O carnê do inquilino nasce junto, uma parcela por mês."
      acoes={
        <>
          <button type="button" className="botao limpo" onClick={aoFechar}>
            Cancelar
          </button>
          <button
            type="button"
            className="botao"
            disabled={!pronto}
            onClick={() =>
              aoCriar({
                imovelId,
                inquilinoId,
                proprietarioId: imovel?.proprietarioId ?? '',
                corretorId,
                aluguel,
                diaVencimento,
                inicio,
                fim,
                mesReajuste: Number(inicio.slice(5, 7)),
              })
            }
          >
            Criar contrato
          </button>
        </>
      }
    >
      <div className="grade-campos">
        <label className="campo largo">
          <span>Imóvel</span>
          <select value={imovelId} onChange={(e) => escolherImovel(e.target.value)}>
            <option value="">Escolha o imóvel</option>
            {dados.imoveis
              .filter((i) => i.ativo && i.finalidade === 'aluguel' && i.situacao !== 'alugado')
              .sort((a, b) => a.titulo.localeCompare(b.titulo))
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {i.codigo} · {i.titulo} — {reais(i.preco)}
                </option>
              ))}
          </select>
        </label>

        <label className="campo largo">
          <span>Inquilino</span>
          <select value={inquilinoId} onChange={(e) => definirInquilino(e.target.value)}>
            <option value="">Escolha a pessoa</option>
            {dados.pessoas
              .filter((p) => p.ativo)
              .sort((a, b) => a.nome.localeCompare(b.nome))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
          </select>
        </label>

        <label className="campo">
          <span>Aluguel</span>
          <div className="moeda">
            <i aria-hidden>R$</i>
            <input
              type="number"
              value={aluguel}
              onChange={(e) => definirAluguel(Number(e.target.value))}
              step={50}
            />
          </div>
        </label>

        <label className="campo">
          <span>Vence todo dia</span>
          <input
            type="number"
            value={diaVencimento}
            onChange={(e) => definirDia(Number(e.target.value))}
            min={1}
            max={28}
          />
        </label>

        <label className="campo">
          <span>Começa em</span>
          <input type="date" value={inicio} onChange={(e) => definirInicio(e.target.value)} />
        </label>

        <label className="campo">
          <span>Duração</span>
          <select value={meses} onChange={(e) => definirMeses(Number(e.target.value))}>
            <option value={12}>12 meses</option>
            <option value={24}>24 meses</option>
            <option value={30}>30 meses</option>
            <option value={36}>36 meses</option>
          </select>
        </label>

        <label className="campo largo">
          <span>Corretor responsável</span>
          <select value={corretorId} onChange={(e) => definirCorretor(e.target.value)}>
            <option value="">Sem corretor</option>
            {tudo.membros
              .filter((m) => m.ativo && m.nivel !== 'atendimento')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
          </select>
        </label>

        {pronto && (
          <p className="nota largo">
            Termina em {formatarData(fim)}. A taxa de administração usa o padrão da corretora, em
            Aparência — você muda dentro do contrato se este for diferente.
          </p>
        )}
      </div>
    </Folha>
  )
}
