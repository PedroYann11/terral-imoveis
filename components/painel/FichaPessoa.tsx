'use client'

import { useEffect, useMemo, useState } from 'react'
import Folha from '@/components/base/Folha'
import AbasTela, { useAba } from '@/components/base/AbasTela'
import Icone, { ICONE_TIPO } from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import BotaoWhatsapp from './BotaoWhatsapp'
import { usePainel } from '@/lib/dados/painel'
import {
  competenciaCurta,
  data as formatarData,
  iniciais,
  plural,
  quando,
  reais,
  telefone as formatarTelefone,
} from '@/lib/formato'
import { ETAPAS } from '@/lib/tipos'
import type { PapelPessoa, Pessoa } from '@/lib/tipos'

const PAPEIS: Array<{ id: PapelPessoa; nome: string; explica: string }> = [
  { id: 'interessado', nome: 'Interessado', explica: 'Procura imóvel para comprar ou alugar.' },
  { id: 'proprietario', nome: 'Proprietário', explica: 'Tem imóvel na carteira da corretora.' },
  { id: 'inquilino', nome: 'Inquilino', explica: 'Mora num imóvel administrado pela corretora.' },
]

const ORIGENS = [
  { id: 'site', nome: 'Site' },
  { id: 'whatsapp', nome: 'WhatsApp' },
  { id: 'indicacao', nome: 'Indicação' },
  { id: 'placa', nome: 'Placa no imóvel' },
  { id: 'balcao', nome: 'Balcão' },
  { id: 'portal', nome: 'Portal de anúncios' },
] as const

const NOME_ETAPA: Record<string, string> = {
  interesse: 'Interesse',
  visita: 'Visita',
  proposta: 'Proposta',
  documentacao: 'Documentação',
  fechado: 'Fechado',
  perdido: 'Perdido',
}

type AbaFicha = 'pessoa' | 'movimento'

export default function FichaPessoa({
  pessoa,
  aoFechar,
}: {
  pessoa: Pessoa | null
  aoFechar: () => void
}) {
  const { dados, tudo, acoes, pode, membro } = usePainel()
  const { aba, definir: trocarAba } = useAba<AbaFicha>('pessoa')
  const [r, definir] = useState<Pessoa | null>(pessoa)

  useEffect(() => {
    definir(pessoa)
    trocarAba('pessoa')
    // trocarAba é estável
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pessoa?.id])

  const visitas = useMemo(
    () =>
      pessoa
        ? dados.visitas
            .filter((v) => v.pessoaId === pessoa.id)
            .sort((a, b) => `${b.data}${b.hora}`.localeCompare(`${a.data}${a.hora}`))
        : [],
    [dados.visitas, pessoa],
  )

  const negocios = useMemo(
    () => (pessoa ? dados.negocios.filter((n) => n.pessoaId === pessoa.id) : []),
    [dados.negocios, pessoa],
  )

  const imoveisDela = useMemo(
    () => (pessoa ? dados.imoveis.filter((i) => i.ativo && i.proprietarioId === pessoa.id) : []),
    [dados.imoveis, pessoa],
  )

  const contratos = useMemo(
    () =>
      pessoa
        ? dados.contratos.filter(
            (c) => c.inquilinoId === pessoa.id || c.proprietarioId === pessoa.id,
          )
        : [],
    [dados.contratos, pessoa],
  )

  if (!pessoa || !r) return null

  const corretor = tudo.membros.find((m) => m.id === r.corretorId)
  const mudou = JSON.stringify(r) !== JSON.stringify(pessoa)
  const quantoMovimento = visitas.length + negocios.length + imoveisDela.length + contratos.length

  const campo = <C extends keyof Pessoa>(chave: C, valor: Pessoa[C]) =>
    definir({ ...r, [chave]: valor })

  const alternarPapel = (papel: PapelPessoa) =>
    campo(
      'papeis',
      r.papeis.includes(papel) ? r.papeis.filter((p) => p !== papel) : [...r.papeis, papel],
    )

  const salvar = () => {
    acoes.salvarPessoa(r)
    aoFechar()
  }

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      largura="media"
      titulo={r.nome || 'Sem nome'}
      linha={
        <>
          {pessoa.papeis.map((p) => (
            <span key={p} className="etiqueta">
              {PAPEIS.find((x) => x.id === p)?.nome ?? p}
            </span>
          ))}
          <span>{pessoa.cidade}</span>
          <span>cadastro de {formatarData(pessoa.criadoEm)}</span>
        </>
      }
      acoes={
        <>
          <button type="button" className="botao limpo" onClick={aoFechar}>
            Cancelar
          </button>
          <button type="button" className="botao" onClick={salvar} disabled={!mudou}>
            {mudou ? 'Salvar' : 'Sem mudanças'}
          </button>
        </>
      }
    >
      <AbasTela
        abas={[
          { id: 'pessoa', nome: 'Cadastro', icone: 'pessoa' },
          { id: 'movimento', nome: 'Movimento', icone: 'agenda', conta: quantoMovimento },
        ]}
        atual={aba}
        aoTrocar={trocarAba}
      />

      {aba === 'pessoa' && (
        <>
          <div className="contatos-botoes">
            <BotaoWhatsapp
              pessoa={pessoa}
              mensagem="negocio-parado"
              campos={{ imovel: 'imóvel que você viu' }}
              rotulo="Chamar no WhatsApp"
              pequeno={false}
            />
            {pessoa.telefone && (
              <a className="botao contorno" href={`tel:${pessoa.telefone}`}>
                <Icone nome="telefone" tamanho={15} />
                {formatarTelefone(pessoa.telefone)}
              </a>
            )}
            {pessoa.email && (
              <a className="botao contorno" href={`mailto:${pessoa.email}`}>
                <Icone nome="email" tamanho={15} />
                {pessoa.email}
              </a>
            )}
          </div>

          <div className="grade-campos">
            <label className="campo largo">
              <span>Nome</span>
              <input value={r.nome} onChange={(e) => campo('nome', e.target.value)} />
            </label>

            <label className="campo">
              <span>WhatsApp</span>
              <input
                value={r.telefone}
                onChange={(e) => campo('telefone', e.target.value)}
                inputMode="tel"
              />
            </label>

            <label className="campo">
              <span>Outro número</span>
              <input
                value={r.telefone2}
                onChange={(e) => campo('telefone2', e.target.value)}
                inputMode="tel"
                placeholder="opcional"
              />
            </label>

            <label className="campo">
              <span>E-mail</span>
              <input
                value={r.email}
                onChange={(e) => campo('email', e.target.value)}
                inputMode="email"
              />
            </label>

            <label className="campo">
              <span>CPF ou CNPJ</span>
              <input
                value={r.documento}
                onChange={(e) => campo('documento', e.target.value)}
                placeholder="só quando fechar negócio"
              />
            </label>

            <label className="campo">
              <span>Cidade</span>
              <input value={r.cidade} onChange={(e) => campo('cidade', e.target.value)} />
            </label>

            <label className="campo">
              <span>Como chegou</span>
              <select
                value={r.origem}
                onChange={(e) => campo('origem', e.target.value as Pessoa['origem'])}
              >
                {ORIGENS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nome}
                  </option>
                ))}
              </select>
            </label>

            <div className="separador largo">
              <span>O que essa pessoa é para a corretora</span>
            </div>

            <div className="campo largo">
              <div className="pilulas">
                {PAPEIS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pilula${r.papeis.includes(p.id) ? ' ativa' : ''}`}
                    onClick={() => alternarPapel(p.id)}
                    data-dica={p.explica}
                  >
                    {p.nome}
                  </button>
                ))}
              </div>
            </div>

            <label className="campo largo">
              <span>Quem atende</span>
              <select
                value={r.corretorId}
                onChange={(e) => campo('corretorId', e.target.value)}
                disabled={membro?.nivel === 'corretor' && r.corretorId !== '' && r.corretorId !== membro.id}
              >
                <option value="">Ninguém assumiu ainda</option>
                {tudo.membros
                  .filter((m) => m.ativo && m.nivel !== 'atendimento')
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
              </select>
            </label>

            {!r.corretorId && membro && membro.nivel !== 'atendimento' && (
              <p className="nota largo alerta-nota">
                <Icone nome="alerta" tamanho={13} />
                Interessado sem corretor some no meio da lista.{' '}
                <button
                  type="button"
                  className="botao limpo pequeno"
                  onClick={() => campo('corretorId', membro.id)}
                >
                  Assumir
                </button>
              </p>
            )}

            <label className="campo largo">
              <span>Observação</span>
              <textarea
                rows={3}
                value={r.observacao}
                onChange={(e) => campo('observacao', e.target.value)}
                placeholder="O que ela procura, quanto pode pagar, horário em que atende…"
              />
            </label>

            {pode('ver-tudo') && (
              <div className="largo botoes-linha">
                <button
                  type="button"
                  className="botao limpo pequeno perigo-texto"
                  onClick={() => {
                    acoes.arquivarPessoa(pessoa.id)
                    aoFechar()
                  }}
                  data-dica="Some das listas. Nada é apagado: visitas e negócios continuam no histórico."
                >
                  <Icone nome="lixeira" tamanho={14} />
                  Arquivar cadastro
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {aba === 'movimento' && (
        <>
          {quantoMovimento === 0 ? (
            <Vazio
              icone="agenda"
              titulo="Nada ainda"
              linha="Quando houver visita, negócio ou contrato, aparece aqui."
            />
          ) : (
            <>
              {corretor && (
                <p className="nota">
                  Quem atende: <b>{corretor.nome}</b>.
                </p>
              )}

              {imoveisDela.length > 0 && (
                <>
                  <div className="separador">
                    <span>{plural(imoveisDela.length, 'imóvel dela', 'imóveis dela')}</span>
                  </div>
                  <ul className="linhas sem-moldura">
                    {imoveisDela.map((i) => (
                      <li key={i.id} className="linha">
                        <span className="linha-corpo">
                          <span className="linha-titulo">{i.titulo}</span>
                          <span className="linha-apoio">
                            <span>{i.codigo}</span>
                            <span>
                              <Icone nome={ICONE_TIPO[i.tipo]} tamanho={13} />
                              {i.bairro}
                            </span>
                          </span>
                        </span>
                        <span className="linha-fim">
                          <span className="linha-valor">{reais(i.preco)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {contratos.length > 0 && (
                <>
                  <div className="separador">
                    <span>{plural(contratos.length, 'contrato', 'contratos')} de locação</span>
                  </div>
                  <ul className="linhas sem-moldura">
                    {contratos.map((c) => {
                      const imovel = dados.imoveis.find((i) => i.id === c.imovelId)
                      return (
                        <li key={c.id} className="linha">
                          <span className="linha-corpo">
                            <span className="linha-titulo">{imovel?.titulo ?? 'Imóvel'}</span>
                            <span className="linha-apoio">
                              <span>
                                {c.inquilinoId === pessoa.id ? 'inquilina' : 'proprietária'}
                              </span>
                              <span>
                                de {formatarData(c.inicio)} a {formatarData(c.fim)}
                              </span>
                            </span>
                          </span>
                          <span className="linha-fim">
                            <span className="linha-valor">
                              {reais(c.aluguel)}
                              <small>por mês</small>
                            </span>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}

              {negocios.length > 0 && (
                <>
                  <div className="separador">
                    <span>{plural(negocios.length, 'negócio', 'negócios')}</span>
                  </div>
                  <ul className="linhas sem-moldura">
                    {negocios
                      .slice()
                      .sort((a, b) => ETAPAS.indexOf(a.etapa) - ETAPAS.indexOf(b.etapa))
                      .map((n) => {
                        const imovel = dados.imoveis.find((i) => i.id === n.imovelId)
                        return (
                          <li key={n.id} className="linha">
                            <span className="linha-corpo">
                              <span className="linha-titulo">{imovel?.titulo ?? 'Imóvel'}</span>
                              <span className="linha-apoio">
                                <span>{NOME_ETAPA[n.etapa]}</span>
                                <span>aberto {quando(n.abertoEm)}</span>
                              </span>
                            </span>
                            <span className="linha-fim">
                              {n.valorProposta > 0 && (
                                <span className="linha-valor">
                                  {reais(n.valorFechado || n.valorProposta)}
                                  <small>{n.valorFechado ? 'fechado' : 'proposta'}</small>
                                </span>
                              )}
                            </span>
                          </li>
                        )
                      })}
                  </ul>
                </>
              )}

              {visitas.length > 0 && (
                <>
                  <div className="separador">
                    <span>{plural(visitas.length, 'visita', 'visitas')}</span>
                  </div>
                  <ul className="linhas sem-moldura">
                    {visitas.slice(0, 8).map((v) => {
                      const imovel = dados.imoveis.find((i) => i.id === v.imovelId)
                      return (
                        <li key={v.id} className="linha">
                          <span className="hora-caixa">
                            <b>{formatarData(v.data).slice(0, 5)}</b>
                            <small>{v.hora}</small>
                          </span>
                          <span className="linha-corpo">
                            <span className="linha-titulo">{imovel?.titulo ?? 'Imóvel'}</span>
                            <span className="linha-apoio">
                              <span>{competenciaCurta(v.data.slice(0, 7))}</span>
                              <span>{v.status}</span>
                            </span>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </>
          )}
        </>
      )}
    </Folha>
  )
}

export function BolhaPessoa({ nome, cor }: { nome: string; cor?: string }) {
  return (
    <span className="bolha" style={cor ? { background: cor } : undefined}>
      {iniciais(nome)}
    </span>
  )
}
