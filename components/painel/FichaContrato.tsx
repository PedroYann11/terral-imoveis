'use client'

import { useEffect, useMemo, useState } from 'react'
import Folha from '@/components/base/Folha'
import AbasTela, { useAba } from '@/components/base/AbasTela'
import Icone from '@/components/base/Icone'
import BotaoWhatsapp from './BotaoWhatsapp'
import { usePainel } from '@/lib/dados/painel'
import {
  competenciaPorExtenso,
  data as formatarData,
  dataPorExtenso,
  diferencaDias,
  hojeISO,
  percentual,
  plural,
  reais,
  telefone as formatarTelefone,
} from '@/lib/formato'
import type { Contrato, Parcela } from '@/lib/tipos'

type AbaFicha = 'contrato' | 'carne'

const NOME_STATUS: Record<Parcela['status'], string> = {
  aberta: 'em aberto',
  paga: 'paga',
  atrasada: 'atrasada',
}

const TOM_STATUS: Record<Parcela['status'], string> = {
  aberta: '',
  paga: 'ok',
  atrasada: 'erro',
}

export default function FichaContrato({
  contrato,
  aoFechar,
}: {
  contrato: Contrato | null
  aoFechar: () => void
}) {
  const { dados, tudo, acoes, pode } = usePainel()
  const { aba, definir: trocarAba } = useAba<AbaFicha>('contrato')
  const [r, definir] = useState<Contrato | null>(contrato)
  const [encerrando, encerrar] = useState(false)

  useEffect(() => {
    definir(contrato)
    trocarAba('contrato')
    encerrar(false)
    // trocarAba é estável
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contrato?.id])

  const parcelas = useMemo(
    () =>
      contrato
        ? dados.parcelas
            .filter((p) => p.contratoId === contrato.id)
            .sort((a, b) => b.competencia.localeCompare(a.competencia))
        : [],
    [dados.parcelas, contrato],
  )

  if (!contrato || !r) return null

  const imovel = dados.imoveis.find((i) => i.id === contrato.imovelId)
  const inquilino = dados.pessoas.find((p) => p.id === contrato.inquilinoId)
  const proprietario = dados.pessoas.find((p) => p.id === contrato.proprietarioId)
  const corretor = tudo.membros.find((m) => m.id === contrato.corretorId)
  const mudou = JSON.stringify(r) !== JSON.stringify(contrato)
  const podeGerir = pode('gerir-locacao')
  const encerrado = contrato.status === 'encerrado'

  const atrasadas = parcelas.filter((p) => p.status === 'atrasada')
  const taxa = Math.round((contrato.aluguel * contrato.taxaAdministracao) / 100)
  const faltam = diferencaDias(hojeISO(), contrato.fim)
  const mesDoReajuste = Number(hojeISO().slice(5, 7)) === contrato.mesReajuste

  const campo = <C extends keyof Contrato>(chave: C, valor: Contrato[C]) =>
    definir({ ...r, [chave]: valor })

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      largura="larga"
      titulo={imovel?.titulo ?? 'Imóvel fora da sua carteira'}
      linha={
        <>
          {imovel && <span className="etiqueta">{imovel.codigo}</span>}
          <span>{inquilino?.nome ?? '—'}</span>
          <span>{reais(contrato.aluguel)} por mês</span>
          {encerrado ? (
            <span className="etiqueta">encerrado</span>
          ) : faltam >= 0 && faltam <= 90 ? (
            <span className="etiqueta alerta" data-dica={`Termina em ${formatarData(contrato.fim)}.`}>
              vence em {faltam} dias
            </span>
          ) : null}
          {atrasadas.length > 0 && (
            <span className="etiqueta erro">
              {plural(atrasadas.length, 'mês atrasado', 'meses atrasados')}
            </span>
          )}
        </>
      }
      acoes={
        encerrando ? (
          <>
            <button type="button" className="botao limpo" onClick={() => encerrar(false)}>
              Voltar
            </button>
            <button
              type="button"
              className="botao"
              onClick={() => {
                acoes.encerrarContrato(contrato.id)
                aoFechar()
              }}
            >
              Encerrar o contrato
            </button>
          </>
        ) : podeGerir ? (
          <>
            <button type="button" className="botao limpo" onClick={aoFechar}>
              Fechar
            </button>
            <button
              type="button"
              className="botao contorno"
              onClick={() => window.print()}
              data-dica="Imprime o carnê desta locação, com os meses e o que falta pagar."
            >
              <Icone nome="imprimir" tamanho={15} />
              Imprimir carnê
            </button>
            <button
              type="button"
              className="botao"
              onClick={() => acoes.salvarContrato(r)}
              disabled={!mudou}
            >
              {mudou ? 'Salvar' : 'Sem mudanças'}
            </button>
          </>
        ) : (
          <button type="button" className="botao contorno" onClick={aoFechar}>
            Fechar
          </button>
        )
      }
    >
      {encerrando ? (
        <div className="confirma">
          <h3>Encerrar este contrato</h3>
          <p>
            O contrato passa a <b>encerrado</b>, {imovel?.titulo} volta a aparecer no site como
            disponível e as parcelas ainda não pagas somem — ninguém cobra aluguel de quem já saiu.
          </p>
          <p className="nota">
            O que já foi pago fica: o histórico e os repasses continuam no financeiro.
          </p>
        </div>
      ) : (
        <>
          <AbasTela
            abas={[
              { id: 'contrato', nome: 'Contrato', icone: 'contrato' },
              {
                id: 'carne',
                nome: 'Carnê',
                icone: 'dinheiro',
                conta: parcelas.length,
                urgente: atrasadas.length > 0,
              },
            ]}
            atual={aba}
            aoTrocar={trocarAba}
          />

          {/* ============================ contrato ============================ */}
          {aba === 'contrato' && (
            <>
              {mesDoReajuste && !encerrado && (
                <p className="nota alerta-nota">
                  <Icone nome="alerta" tamanho={13} />O reajuste pelo {contrato.indiceReajuste} cai
                  neste mês.
                  <BotaoWhatsapp
                    pessoa={inquilino}
                    mensagem="locacao-reajuste"
                    campos={{
                      imovel: imovel?.titulo ?? 'o imóvel',
                      valor: reais(contrato.aluguel),
                      indice: contrato.indiceReajuste,
                    }}
                    rotulo="Avisar"
                  />
                </p>
              )}

              <div className="conta">
                <div>
                  <small>Aluguel</small>
                  <b>{reais(contrato.aluguel)}</b>
                </div>
                <span aria-hidden>→</span>
                <div>
                  <small>Taxa da corretora ({percentual(contrato.taxaAdministracao, 0)})</small>
                  <b>{reais(taxa)}</b>
                </div>
                <span aria-hidden>+</span>
                <div>
                  <small>Repasse ao proprietário</small>
                  <b>{reais(contrato.aluguel - taxa)}</b>
                </div>
              </div>

              <div className="grade-campos">
                <div className="separador largo">
                  <span>Quem é quem</span>
                </div>

                <Pessoa rotulo="Inquilino" nome={inquilino?.nome} fone={inquilino?.telefone} />
                <Pessoa
                  rotulo="Proprietário"
                  nome={proprietario?.nome}
                  fone={proprietario?.telefone}
                />

                <label className="campo">
                  <span>Corretor responsável</span>
                  <select
                    value={r.corretorId}
                    onChange={(e) => campo('corretorId', e.target.value)}
                    disabled={!podeGerir || encerrado}
                  >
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

                <div className="separador largo">
                  <span>Valores e prazos</span>
                </div>

                <label className="campo">
                  <span>Aluguel</span>
                  <div className="moeda">
                    <i aria-hidden>R$</i>
                    <input
                      type="number"
                      value={r.aluguel}
                      onChange={(e) => campo('aluguel', Number(e.target.value))}
                      disabled={!podeGerir || encerrado}
                      step={50}
                    />
                  </div>
                </label>

                <label className="campo">
                  <span>Taxa de administração</span>
                  <div className="moeda sufixo">
                    <input
                      type="number"
                      value={r.taxaAdministracao}
                      onChange={(e) => campo('taxaAdministracao', Number(e.target.value))}
                      disabled={!podeGerir || encerrado}
                      step={0.5}
                    />
                    <i aria-hidden>% do aluguel</i>
                  </div>
                </label>

                <label className="campo">
                  <span>Vence todo dia</span>
                  <input
                    type="number"
                    value={r.diaVencimento}
                    onChange={(e) => campo('diaVencimento', Number(e.target.value))}
                    disabled={!podeGerir || encerrado}
                    min={1}
                    max={28}
                  />
                </label>

                <label className="campo">
                  <span>Reajuste</span>
                  <select
                    value={r.indiceReajuste}
                    onChange={(e) =>
                      campo('indiceReajuste', e.target.value as Contrato['indiceReajuste'])
                    }
                    disabled={!podeGerir || encerrado}
                  >
                    <option value="IGPM">IGP-M</option>
                    <option value="IPCA">IPCA</option>
                  </select>
                </label>

                <label className="campo">
                  <span>Começou</span>
                  <input
                    type="date"
                    value={r.inicio}
                    onChange={(e) => campo('inicio', e.target.value)}
                    disabled={!podeGerir || encerrado}
                  />
                </label>

                <label className="campo">
                  <span>Termina</span>
                  <input
                    type="date"
                    value={r.fim}
                    onChange={(e) => campo('fim', e.target.value)}
                    disabled={!podeGerir || encerrado}
                  />
                </label>

                {podeGerir && !encerrado && (
                  <div className="largo botoes-linha">
                    <button
                      type="button"
                      className="botao limpo pequeno perigo-texto"
                      onClick={() => encerrar(true)}
                    >
                      <Icone nome="fechar" tamanho={14} />
                      Encerrar contrato
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ============================ carnê ============================ */}
          {aba === 'carne' && (
            <div className="carne">
              <header className="carne-topo">
                <div>
                  <h3>Carnê de {inquilino?.nome ?? '—'}</h3>
                  <p>
                    {imovel?.titulo} · {reais(contrato.aluguel)} todo dia {contrato.diaVencimento} ·
                    contrato de {formatarData(contrato.inicio)} a {formatarData(contrato.fim)}
                  </p>
                </div>
                <p className="so-impressao">
                  {dados.aparencia.nomeFantasia} · {dados.aparencia.creci}
                  <br />
                  Emitido em {dataPorExtenso(hojeISO())} de {hojeISO().slice(0, 4)}
                </p>
              </header>

              <ul className="linhas">
                {parcelas.map((p) => (
                  <li key={p.id}>
                    <div className="linha">
                      <span className="hora-caixa">
                        <b>{p.competencia.slice(5, 7)}</b>
                        <small>{p.competencia.slice(2, 4)}</small>
                      </span>
                      <span className="linha-corpo">
                        <span className="linha-titulo">{competenciaPorExtenso(p.competencia)}</span>
                        <span className="linha-apoio">
                          <span>vence {formatarData(p.vencimento)}</span>
                          {p.pagoEm && <span>pago em {formatarData(p.pagoEm)}</span>}
                        </span>
                      </span>
                      <span className="linha-fim">
                        <span className={`etiqueta ${TOM_STATUS[p.status]}`}>
                          {NOME_STATUS[p.status]}
                        </span>
                        <span className="linha-valor">{reais(p.valor)}</span>
                        {podeGerir && (
                          <span className="acoes-linha nao-imprime">
                            {p.status === 'atrasada' && (
                              <BotaoWhatsapp
                                pessoa={inquilino}
                                mensagem="locacao-atraso"
                                campos={{
                                  competencia: competenciaPorExtenso(p.competencia),
                                  valor: reais(p.valor),
                                  vencimento: formatarData(p.vencimento),
                                }}
                                rotulo="Cobrar"
                              />
                            )}
                            {p.status === 'aberta' && (
                              <BotaoWhatsapp
                                pessoa={inquilino}
                                mensagem="locacao-vencimento"
                                campos={{
                                  competencia: competenciaPorExtenso(p.competencia),
                                  valor: reais(p.valor),
                                  vencimento: formatarData(p.vencimento),
                                }}
                                rotulo="Lembrar"
                              />
                            )}
                            {p.status === 'paga' ? (
                              <button
                                type="button"
                                className="botao limpo pequeno"
                                onClick={() => acoes.reabrirParcela(p.id)}
                                data-dica="Desfaz a baixa. O repasse ao proprietário também volta atrás."
                              >
                                Desfazer
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="botao contorno pequeno"
                                onClick={() => acoes.baixarParcela(p.id)}
                                data-dica="Marca como paga e já cria o repasse do proprietário, com a taxa descontada."
                              >
                                <Icone nome="certo" tamanho={14} />
                                Dar baixa
                              </button>
                            )}
                          </span>
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="nota nao-imprime">
                Dar baixa não é só marcar a parcela: o repasse ao proprietário nasce junto, já com a
                taxa de {percentual(contrato.taxaAdministracao, 0)} descontada. Ele aparece no
                Financeiro esperando pagamento.
              </p>
            </div>
          )}

          {corretor && (
            <p className="nota nao-imprime">
              Contrato acompanhado por <b>{corretor.nome}</b>.
            </p>
          )}
        </>
      )}
    </Folha>
  )
}

function Pessoa({
  rotulo,
  nome,
  fone,
}: {
  rotulo: string
  nome?: string
  fone?: string
}) {
  return (
    <div className="campo">
      <span>{rotulo}</span>
      <p className="campo-leitura">
        {nome ?? '—'}
        {fone && <small>{formatarTelefone(fone)}</small>}
      </p>
    </div>
  )
}
