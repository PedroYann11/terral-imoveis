'use client'

import { useMemo, useState } from 'react'
import Tela, { Bloco, Numeros } from '@/components/painel/Tela'
import BotaoWhatsapp from '@/components/painel/BotaoWhatsapp'
import Caixa from '@/components/painel/Caixa'
import Contas from '@/components/painel/Contas'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import ListaQueRecolhe from '@/components/base/ListaQueRecolhe'
import { Barras, Colunas, Numero, Rosca } from '@/components/base/graficos'
import { usePainel } from '@/lib/dados/painel'
import {
  competenciaCurta,
  competenciaDe,
  competenciaPorExtenso,
  competenciasAte,
  data as formatarData,
  dataPorExtenso,
  hojeISO,
  percentual,
  plural,
  reais,
  somarMeses,
  valorCurto,
} from '@/lib/formato'
import { comissaoRecebidaNoMes, taxaRecebidaNoMes } from '@/lib/consultas'
import { contas, prazoDe } from '@/lib/caixa'

const CORES = ['var(--marca)', 'var(--destaque)']

export default function TelaFinanceiro() {
  const { dados, tudo, acoes, pode } = usePainel()
  const hoje = hojeISO()
  const mes = competenciaDe(hoje)
  const diaDeHoje = Number(hoje.slice(8, 10))

  const [escolhido, escolher] = useState(mes)
  /**
   * `resumo` é a leitura do mês; `caixa` é o que já andou; `vencer` é o
   * que ainda vai acontecer. Três vistas da mesma planilha.
   */
  const [visao, definirVisao] = useState<'resumo' | 'caixa' | 'vencer'>('resumo')
  /** Cada clique em "Novo lançamento" vira um pedido para o caixa abrir a ficha. */
  const [pedidoNovo, pedir] = useState(0)

  /* O pedido zera ao trocar de vista: senão a vista que entra nasce com um
     pedido antigo pendente e abre uma ficha em branco sem ninguém pedir. */
  const trocarVisao = (nova: 'resumo' | 'caixa' | 'vencer') => {
    pedir(0)
    definirVisao(nova)
  }

  const meses = useMemo(() => competenciasAte(mes, 12), [mes])

  const series = useMemo(
    () => [
      {
        nome: 'Comissão de venda',
        cor: CORES[0],
        valores: meses.map((m) => comissaoRecebidaNoMes(dados, m)),
      },
      {
        nome: 'Taxa de aluguel',
        cor: CORES[1],
        valores: meses.map((m) => taxaRecebidaNoMes(dados, m)),
      },
    ],
    [dados, meses],
  )

  /* ---------- os números do topo ---------- */

  // O mês corrente comparado com o mês passado no mesmo dia: comparar 16
  // dias contra 30 mostraria uma queda que não existe.
  const mesPassado = competenciaDe(somarMeses(hoje, -1))

  // A taxa de aluguel é da casa. Para o corretor, só a comissão dele —
  // senão o número diria que ele ganhou algo que não ganhou.
  const souDono = pode('ver-tudo')
  const entrouMes =
    comissaoRecebidaNoMes(dados, mes) + (souDono ? taxaRecebidaNoMes(dados, mes) : 0)
  const entrouMesPassado =
    comissaoRecebidaNoMes(dados, mesPassado, diaDeHoje) +
    (souDono ? taxaRecebidaNoMes(dados, mesPassado, diaDeHoje) : 0)

  const comissoesPrevistas = dados.comissoes.filter((c) => c.status === 'prevista')
  const aReceber = comissoesPrevistas.reduce((s, c) => s + c.valorTotal, 0)

  const repassesPendentes = dados.repasses.filter((r) => r.status === 'previsto')
  const aPagar = repassesPendentes.reduce((s, r) => s + r.valorRepassado, 0)

  const atrasadas = dados.parcelas.filter((p) => p.status === 'atrasada')
  const valorAtrasado = atrasadas.reduce((s, p) => s + p.valor, 0)

  /** Quantas contas já venceram — o número que vai na pílula "A vencer". */
  const contasVencidas = useMemo(
    () => (souDono ? contas(dados).filter((c) => prazoDe(c, hoje) === 'vencida').length : 0),
    [dados, hoje, souDono],
  )

  /* ---------- o mês escolhido ---------- */

  const comissoesDoMes = useMemo(
    () =>
      dados.comissoes
        .filter((c) =>
          c.status === 'recebida'
            ? competenciaDe(c.recebidaEm ?? '') === escolhido
            : c.competencia === escolhido,
        )
        .sort((a, b) => b.valorTotal - a.valorTotal),
    [dados.comissoes, escolhido],
  )

  const repassesDoMes = useMemo(
    () =>
      dados.repasses
        .filter((r) => r.competencia === escolhido)
        .sort((a, b) => b.valorRepassado - a.valorRepassado),
    [dados.repasses, escolhido],
  )

  const comissaoMes = comissoesDoMes
    .filter((c) => c.status === 'recebida')
    .reduce((s, c) => s + c.valorTotal, 0)
  const taxaMes = repassesDoMes.reduce((s, r) => s + r.valorTaxa, 0)

  /** Quanto cada corretor levou no mês escolhido. Nome empilhado vira barra. */
  const porCorretor = useMemo(() => {
    const mapa = new Map<string, number>()
    comissoesDoMes.forEach((c) => {
      mapa.set(c.corretorId, (mapa.get(c.corretorId) ?? 0) + c.parteCorretor)
    })
    return [...mapa.entries()]
      .map(([id, valor]) => {
        const membro = tudo.membros.find((m) => m.id === id)
        return {
          rotulo: membro?.nome.split(' ')[0] ?? '—',
          valor,
          cor: membro?.cor,
          dica: `${membro?.nome ?? 'Sem corretor'} · ${reais(valor)} de comissão em ${competenciaPorExtenso(escolhido)}.`,
        }
      })
      .sort((a, b) => b.valor - a.valor)
  }, [comissoesDoMes, tudo.membros, escolhido])

  const nomeImovelDoNegocio = (negocioId: string) => {
    const negocio = dados.negocios.find((n) => n.id === negocioId)
    return dados.imoveis.find((i) => i.id === negocio?.imovelId)?.titulo ?? 'Imóvel'
  }

  /* Quem divide a linha com o gráfico de meses. Sem a rosca, o gráfico
     toma as doze colunas em vez de deixar um terço da tela vazio. */
  const temRosca = souDono && (comissaoMes > 0 || taxaMes > 0)

  return (
    <Tela
      titulo="Financeiro"
      linha={
        souDono
          ? visao === 'caixa'
            ? 'Entrou, saiu e o que sobrou — o que antes ficava na planilha'
            : visao === 'vencer'
              ? 'O que ainda vai vencer, dos dois lados'
              : `${reais(entrouMes)} entraram em ${competenciaPorExtenso(mes)}`
          : 'A sua parte das comissões'
      }
      acoes={
        visao === 'caixa' ? (
          <button type="button" className="botao" onClick={() => pedir((n) => n + 1)}>
            <Icone nome="mais" tamanho={16} />
            Novo lançamento
          </button>
        ) : visao === 'vencer' ? (
          <button type="button" className="botao" onClick={() => pedir((n) => n + 1)}>
            <Icone nome="mais" tamanho={16} />
            Nova conta
          </button>
        ) : (
          <button
            type="button"
            className="botao contorno"
            onClick={() => window.print()}
            data-dica="Imprime o relatório do mês escolhido: o que entrou, o que falta receber e o que falta pagar."
          >
            <Icone nome="imprimir" tamanho={16} />
            Imprimir o mês
          </button>
        )
      }
    >
      <p className="so-impressao cabecalho-impresso">
        {dados.aparencia.nomeFantasia} · {dados.aparencia.creci} — relatório de{' '}
        {competenciaPorExtenso(escolhido)}, emitido em {dataPorExtenso(hoje)} de {hoje.slice(0, 4)}
      </p>

      {/* Três vistas da mesma tela: a leitura do mês, o caderno do dia e a
          agenda do que vem. Só o dono tem caixa — o corretor vê a comissão
          dele, e mais nada. */}
      {souDono && (
        <div className="pilulas nao-imprime" style={{ marginBottom: 'var(--e-4)' }}>
          <button
            type="button"
            className={`pilula${visao === 'resumo' ? ' ativa' : ''}`}
            onClick={() => trocarVisao('resumo')}
          >
            <Icone nome="grafico" tamanho={14} /> Resumo
          </button>
          <button
            type="button"
            className={`pilula${visao === 'caixa' ? ' ativa' : ''}`}
            onClick={() => trocarVisao('caixa')}
          >
            <Icone nome="dinheiro" tamanho={14} /> Caixa
          </button>
          <button
            type="button"
            className={`pilula${visao === 'vencer' ? ' ativa' : ''}`}
            onClick={() => trocarVisao('vencer')}
          >
            <Icone nome="agenda" tamanho={14} /> A vencer
            {contasVencidas > 0 && <b>{contasVencidas}</b>}
          </button>
        </div>
      )}

      {visao === 'vencer' && souDono ? (
        <Contas pedidoNovo={pedidoNovo} />
      ) : visao === 'caixa' && souDono ? (
        <Caixa mes={escolhido} meses={meses} aoTrocarMes={escolher} pedidoNovo={pedidoNovo} />
      ) : (
        <>
      <Numeros>
        <Numero
          rotulo={souDono ? 'Entrou no mês' : 'Sua comissão no mês'}
          valor={valorCurto(entrouMes)}
          atual={entrouMes}
          anterior={entrouMesPassado}
          contra={`que o mês passado até o dia ${diaDeHoje}`}
          dica={
            souDono
              ? 'Comissão de venda mais taxa de aluguel, pelo dia em que o dinheiro caiu.'
              : 'A sua parte das comissões, pelo dia em que o dinheiro caiu.'
          }
        />
        <Numero
          href="/painel/negocios"
          rotulo={souDono ? 'Comissão a receber' : 'Sua comissão a receber'}
          valor={valorCurto(aReceber)}
          rodape={plural(comissoesPrevistas.length, 'venda esperando', 'vendas esperando')}
          dica="Vendas fechadas cuja comissão ainda não caiu. Costuma cair na escritura."
        />
        {souDono && (
          <Numero
            href="/painel/locacao"
            rotulo="Repasse a pagar"
            valor={valorCurto(aPagar)}
            rodape={plural(repassesPendentes.length, 'proprietário', 'proprietários')}
            dica="Aluguel que o inquilino pagou e a corretora ainda não devolveu ao dono do imóvel."
          />
        )}
        {souDono && (
          <Numero
            href="/painel/locacao"
            rotulo="Em atraso"
            valor={valorCurto(valorAtrasado)}
            rodape={
              atrasadas.length === 0
                ? 'ninguém devendo'
                : plural(atrasadas.length, 'aluguel vencido', 'aluguéis vencidos')
            }
            subirEBom={false}
            dica="Parcelas vencidas e não pagas, de qualquer mês."
          />
        )}
      </Numeros>

      {/* ---------- o meio: as duas vistas de tendência, lado a lado ---------- */}
      <div className="grade">
        <Bloco
          className={`${temRosca ? 'col-8' : 'col-12'} estica`}
          titulo="Mês a mês"
          icone="grafico"
          dica="O que de fato entrou no caixa em cada mês, pelo dia do pagamento. Clique numa coluna para ver o mês embaixo."
          acao={
            escolhido !== mes && (
              <button type="button" className="botao limpo pequeno" onClick={() => escolher(mes)}>
                Voltar para {competenciaCurta(mes)}
              </button>
            )
          }
        >
          <Colunas
            competencias={meses}
            series={series}
            selecionada={escolhido}
            aoSelecionar={escolher}
            formatar={valorCurto}
            altura={230}
          />
        </Bloco>

        {temRosca && (
          <Bloco
            className="col-4"
            titulo="De onde veio o dinheiro"
            icone="funil"
            dica="Venda é dinheiro grande e irregular; aluguel é pequeno e todo mês. Uma corretora saudável tem os dois."
          >
            <Rosca
              fatias={[
                { rotulo: 'Venda', valor: comissaoMes, cor: CORES[0] },
                { rotulo: 'Aluguel', valor: taxaMes, cor: CORES[1] },
              ]}
              centroValor={valorCurto(comissaoMes + taxaMes)}
              centroRotulo={competenciaCurta(escolhido)}
              formatar={reais}
            />
            <p className="nota">
              {comissaoMes + taxaMes === 0
                ? 'Nada entrou neste mês.'
                : `A taxa de aluguel pagou ${percentual((taxaMes / (comissaoMes + taxaMes)) * 100, 0)} do que entrou — é a parte que não depende de fechar venda.`}
            </p>
          </Bloco>
        )}
      </div>

      {/* ---------- a base: as listas do dia ----------
           À esquerda, duas listas curtas empilhadas; à direita, a longa.
           As duas colunas fecham na mesma altura, então nenhuma delas
           deixa meia tela de areia embaixo. */}
      <div className="grade">
        <div className="pilha col-5">
        <Bloco
          titulo={`Comissões de ${competenciaPorExtenso(escolhido)}`}
          icone="dinheiro"
          acao={<b className="bloco-valor">{reais(comissaoMes)}</b>}
        >
          {comissoesDoMes.length === 0 ? (
            <Vazio icone="dinheiro" titulo="Nenhuma comissão neste mês" />
          ) : (
            <ul className="linhas sem-moldura">
              <ListaQueRecolhe
                itens={comissoesDoMes}
                quantas={6}
                nome="comissões"
                feminino
                desenhar={(c) => {
                  const membro = tudo.membros.find((m) => m.id === c.corretorId)
                  return (
                    <li key={c.id} className="linha">
                      <span className="linha-corpo">
                        <span className="linha-titulo">{nomeImovelDoNegocio(c.negocioId)}</span>
                        <span className="linha-apoio">
                          <span>{membro?.nome ?? 'sem corretor'}</span>
                          {c.recebidaEm ? (
                            <span>caiu em {formatarData(c.recebidaEm)}</span>
                          ) : (
                            <span>prevista</span>
                          )}
                          {souDono && (
                            <span>
                              casa {reais(c.parteCorretora)} · corretor {reais(c.parteCorretor)}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="linha-fim">
                        <span className="linha-valor">
                          {reais(souDono ? c.valorTotal : c.parteCorretor)}
                          <small>{souDono ? 'total' : 'sua parte'}</small>
                        </span>
                        {c.status === 'prevista' && pode('ver-dinheiro') && souDono && (
                          <button
                            type="button"
                            className="botao contorno pequeno nao-imprime"
                            onClick={() => acoes.receberComissao(c.id)}
                            data-dica="Marca a comissão como recebida, na data de hoje."
                          >
                            <Icone nome="certo" tamanho={14} />
                            Recebi
                          </button>
                        )}
                      </span>
                    </li>
                  )
                }}
              />
            </ul>
          )}
        </Bloco>

        {souDono && atrasadas.length > 0 && (
          <Bloco
            className="rola"
            titulo="Aluguéis atrasados"
            icone="alerta"
            dica="Parcelas vencidas em qualquer mês. Cobrar cedo é o que evita virar dívida."
            acao={<b className="bloco-valor">{reais(valorAtrasado)}</b>}
          >
          <ul className="linhas sem-moldura">
            {atrasadas.map((p) => {
              const contrato = dados.contratos.find((c) => c.id === p.contratoId)
              const inquilino = dados.pessoas.find((x) => x.id === contrato?.inquilinoId)
              const imovel = dados.imoveis.find((i) => i.id === contrato?.imovelId)
              return (
                <li key={p.id} className="linha">
                  <span className="linha-corpo">
                    <span className="linha-titulo">{inquilino?.nome ?? '—'}</span>
                    <span className="linha-apoio">
                      <span>{competenciaPorExtenso(p.competencia)}</span>
                      <span>venceu em {formatarData(p.vencimento)}</span>
                      <span>
                        <Icone nome="casa" tamanho={13} />
                        {imovel?.titulo ?? 'Imóvel'}
                      </span>
                    </span>
                  </span>
                  <span className="linha-fim">
                    <span className="linha-valor">{reais(p.valor)}</span>
                    <span className="acoes-linha nao-imprime">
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
                      <button
                        type="button"
                        className="botao contorno pequeno"
                        onClick={() => acoes.baixarParcela(p.id)}
                        data-dica="Marca como paga e cria o repasse do proprietário."
                      >
                        Pagou
                      </button>
                    </span>
                  </span>
                </li>
              )
              })}
            </ul>
          </Bloco>
        )}
        </div>

        <div className="pilha col-7">
        {souDono && (
          <Bloco
            titulo={`Repasses de ${competenciaPorExtenso(escolhido)}`}
            icone="contrato"
            dica="O aluguel devolvido ao proprietário, já sem a taxa. Nasce quando você dá baixa na parcela."
            acao={<b className="bloco-valor">taxa {reais(taxaMes)}</b>}
          >
            {repassesDoMes.length === 0 ? (
              <Vazio icone="contrato" titulo="Nenhum repasse neste mês" />
            ) : (
              <ul className="linhas sem-moldura">
                <ListaQueRecolhe
                  itens={repassesDoMes}
                  quantas={6}
                  nome="repasses"
                  feminino={false}
                  desenhar={(r) => {
                    const contrato = dados.contratos.find((c) => c.id === r.contratoId)
                    const imovel = dados.imoveis.find((i) => i.id === contrato?.imovelId)
                    const dono = dados.pessoas.find((p) => p.id === contrato?.proprietarioId)
                    return (
                      <li key={r.id} className="linha">
                        <span className="linha-corpo">
                          <span className="linha-titulo">{dono?.nome ?? '—'}</span>
                          <span className="linha-apoio">
                            <span>
                              <Icone nome="casa" tamanho={13} />
                              {imovel?.titulo ?? 'Imóvel'}
                            </span>
                            <span>
                              aluguel {reais(r.valorAluguel)} · taxa {reais(r.valorTaxa)}
                            </span>
                          </span>
                        </span>
                        <span className="linha-fim">
                          <span className={`etiqueta ${r.status === 'pago' ? 'ok' : 'alerta'}`}>
                            {r.status === 'pago' ? 'pago' : 'a pagar'}
                          </span>
                          <span className="linha-valor">{reais(r.valorRepassado)}</span>
                          {r.status === 'previsto' && (
                            <span className="acoes-linha nao-imprime">
                              <BotaoWhatsapp
                                pessoa={dono}
                                mensagem="proprietario-repasse"
                                campos={{
                                  competencia: competenciaPorExtenso(r.competencia),
                                  valor: reais(r.valorRepassado),
                                  imovel: imovel?.titulo ?? 'seu imóvel',
                                }}
                                rotulo="Avisar"
                              />
                              <button
                                type="button"
                                className="botao contorno pequeno"
                                onClick={() => acoes.pagarRepasse(r.id)}
                              >
                                <Icone nome="certo" tamanho={14} />
                                Paguei
                              </button>
                            </span>
                          )}
                        </span>
                      </li>
                    )
                  }}
                />
              </ul>
            )}
          </Bloco>
        )}

        {porCorretor.length > 0 && (
          <Bloco
            titulo="Quanto cada corretor levou"
            icone="equipe"
            dica="A parte do corretor nas comissões do mês escolhido. A outra parte fica com a casa."
          >
            <Barras
              itens={porCorretor.map((c) => ({
                rotulo: c.rotulo,
                valor: c.valor,
                cor: c.cor,
                dica: c.dica,
              }))}
              formatar={valorCurto}
            />
          </Bloco>
        )}
        </div>
      </div>

      <p className="nota">
        Tudo aqui vem das outras telas: a comissão nasce quando a venda é registrada em Negócios, e
        o repasse nasce quando você dá baixa no carnê, em Locação. Nenhum número é digitado duas
        vezes.
      </p>
        </>
      )}
    </Tela>
  )
}
