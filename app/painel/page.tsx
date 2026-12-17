'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import Tela, { Bloco, Numeros } from '@/components/painel/Tela'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import ListaQueRecolhe from '@/components/base/ListaQueRecolhe'
import { Barras, Numero, CORES_SERIE } from '@/components/base/graficos'
import { usePainel } from '@/lib/dados/painel'
import {
  comissaoRecebidaNoMes,
  diasNoAr,
  imoveisNoAr,
  imoveisParados,
  nomeImovel,
  nomePessoa,
  pendencias,
  receitaDoMes,
  valorEmProposta,
  visitasDaFrente,
  visitasDoDia,
} from '@/lib/consultas'
import {
  competenciaDe,
  dataPorExtenso,
  diaDaSemana,
  diferencaDias,
  hojeISO,
  iniciais,
  plural,
  primeiroNome,
  quando,
  reais,
  somarMeses,

} from '@/lib/formato'
import { ETAPAS } from '@/lib/tipos'
import type { EtapaNegocio } from '@/lib/tipos'

const NOME_ETAPA: Record<EtapaNegocio, string> = {
  interesse: 'Interesse',
  visita: 'Visita',
  proposta: 'Proposta',
  documentacao: 'Documentação',
  fechado: 'Fechado',
  perdido: 'Perdido',
}

export default function Inicio() {
  const { dados, tudo, membro, pode } = usePainel()
  const hoje = hojeISO()
  const mes = competenciaDe(hoje)
  const mesPassado = competenciaDe(somarMeses(hoje, -1))
  const diaDeHoje = Number(hoje.slice(8, 10))

  const lista = useMemo(() => pendencias(dados), [dados])
  const deHoje = useMemo(() => visitasDoDia(dados, hoje), [dados, hoje])
  const daFrente = useMemo(() => visitasDaFrente(dados, 10), [dados])
  const noAr = useMemo(() => imoveisNoAr(dados), [dados])
  const parados = useMemo(() => imoveisParados(dados, 60), [dados])

  const visitasSemana = dados.visitas.filter(
    (v) => v.data >= hoje && diferencaDias(hoje, v.data) < 7 && v.status !== 'cancelada',
  ).length
  const visitasSemanaPassada = dados.visitas.filter(
    (v) =>
      v.data < hoje &&
      diferencaDias(v.data, hoje) <= 7 &&
      v.status !== 'cancelada',
  ).length

  const funil = ETAPAS.filter((e) => e !== 'fechado' && e !== 'perdido').map((etapa, i) => ({
    rotulo: NOME_ETAPA[etapa],
    valor: dados.negocios.filter((n) => n.ativo && n.etapa === etapa).length,
    cor: CORES_SERIE[i % CORES_SERIE.length],
    dica: `${NOME_ETAPA[etapa]}: ${reais(
      dados.negocios
        .filter((n) => n.ativo && n.etapa === etapa)
        .reduce((s, n) => s + (n.valorProposta || 0), 0),
    )} em proposta`,
  }))

  const maisVistos = [...noAr]
    .sort((a, b) => b.visualizacoes - a.visualizacoes)
    .slice(0, 6)
    .map((i) => ({
      rotulo: i.codigo,
      valor: i.visualizacoes,
      dica: `${i.titulo} — ${i.bairro}, ${i.cidade}`,
    }))

  const minhaComissao = comissaoRecebidaNoMes(dados, mes, diaDeHoje)
  const minhaComissaoPassada = comissaoRecebidaNoMes(dados, mesPassado, diaDeHoje)

  const saudacao = membro ? `Bom dia, ${primeiroNome(membro.nome)}.` : 'Painel'

  return (
    <Tela
      titulo={saudacao}
      linha={
        <>
          {diaDaSemana(hoje)}, {dataPorExtenso(hoje)}
          {deHoje.length > 0 && ` · ${plural(deHoje.length, 'visita', 'visitas')} na agenda`}
        </>
      }
    >
      {/* ---------- o que precisa de você ---------- */}
      {lista.length > 0 && (
        <div className="pendencias">
          {lista.map((p) => (
            <Link key={p.id} href={p.destino} className={`pendencia ${p.tom}`}>
              <b className="numero">{p.quantidade}</b>
              <span>{p.texto}</span>
              <Icone nome="seta-direita" tamanho={15} />
            </Link>
          ))}
        </div>
      )}

      {/* ---------- números ---------- */}
      <Numeros>
        <Numero
          href="/painel/imoveis"
          rotulo={pode('ver-tudo') ? 'Imóveis no ar' : 'Meus imóveis no ar'}
          valor={String(noAr.length)}
          rodape={`${dados.imoveis.filter((i) => i.ativo).length} na carteira`}
          dica="Imóvel ativo, disponível e com preço. É o que o site mostra agora."
        />
        <Numero
          href="/painel/visitas"
          rotulo="Visitas nos próximos 7 dias"
          valor={String(visitasSemana)}
          atual={visitasSemana}
          anterior={visitasSemanaPassada}
          contra="que os 7 dias que passaram"
          dica="Visitas marcadas, confirmadas e realizadas. Canceladas não entram."
        />
        {pode('gerir-negocio') && (
          <Numero
            href="/painel/negocios"
            rotulo="Na mesa agora"
            valor={reais(valorEmProposta(dados))}
            rodape={`${plural(
              dados.negocios.filter((n) => n.ativo && (n.etapa === 'proposta' || n.etapa === 'documentacao')).length,
              'proposta em aberto',
              'propostas em aberto',
            )}`}
            dica="Soma das propostas em proposta e em documentação. Ainda não é dinheiro."
          />
        )}
        {pode('ver-dinheiro') ? (
          <Numero
            href="/painel/financeiro"
            rotulo="Entrou até hoje"
            valor={reais(receitaDoMes(dados, mes, diaDeHoje))}
            atual={receitaDoMes(dados, mes, diaDeHoje)}
            anterior={receitaDoMes(dados, mesPassado, diaDeHoje)}
            contra={`que até o dia ${diaDeHoje} do mês passado`}
            dica="Comissão de venda recebida mais a taxa de administração dos aluguéis pagos. Compara com o mesmo dia do mês passado — comparar meio mês com um mês inteiro mostraria uma queda que não existe."
          />
        ) : (
          membro?.nivel === 'corretor' && (
            <Numero
              href="/painel/negocios"
            rotulo="Minha comissão até hoje"
              valor={reais(minhaComissao)}
              atual={minhaComissao}
              anterior={minhaComissaoPassada}
              contra={`que até o dia ${diaDeHoje} do mês passado`}
              dica="A sua parte das vendas fechadas que já foram recebidas."
            />
          )
        )}
        {membro?.nivel === 'atendimento' && (
          <Numero
            href="/painel/pessoas"
            rotulo="Interessados novos na semana"
            valor={String(
              dados.pessoas.filter(
                (p) => p.papeis.includes('interessado') && diferencaDias(p.criadoEm, hoje) <= 7,
              ).length,
            )}
            dica="Quem entrou em contato nos últimos 7 dias, por qualquer canal."
          />
        )}
      </Numeros>

      <div className="grade">
        {/* O dia a dia à esquerda, as duas leituras de números à direita.
           As duas colunas são da mesma linha da grade, então terminam
           juntas: nada de bloco curto com um vão embaixo. */}
        <div className="pilha col-7">
        {/* ---------- agenda ---------- */}
        <Bloco
          titulo="Agenda"
          icone="agenda"
          acao={
            <Link href="/painel/visitas" className="botao limpo pequeno">
              Ver todas
              <Icone nome="seta-direita" tamanho={14} />
            </Link>
          }
        >
          <div className="bloco-corpo justo">
            {daFrente.length === 0 ? (
              <Vazio
                icone="agenda"
                titulo="Nenhuma visita marcada"
                linha="Quando alguém marcar pelo site ou pelo WhatsApp, aparece aqui."
              />
            ) : (
              <ul className="linhas">
                <ListaQueRecolhe
                  itens={daFrente}
                  quantas={6}
                  nome="visitas"
                  desenhar={(visita) => {
                    const corretor = tudo.membros.find((m) => m.id === visita.corretorId)
                    return (
                      <li key={visita.id}>
                        <Link href="/painel/visitas" className="linha">
                          <span className="hora-caixa">
                            <b>{visita.hora}</b>
                            <small>{quando(visita.data, hoje)}</small>
                          </span>
                          <span className="linha-corpo">
                            <span className="linha-titulo">{nomePessoa(dados, visita.pessoaId)}</span>
                            <span className="linha-apoio">
                              <span>{nomeImovel(dados, visita.imovelId)}</span>
                            </span>
                          </span>
                          <span className="linha-fim">
                            {visita.status === 'marcada' && (
                              <span className="etiqueta alerta">a confirmar</span>
                            )}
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
                        </Link>
                      </li>
                    )
                  }}
                />
              </ul>
            )}
          </div>
        </Bloco>

        {/* ---------- parados ---------- */}
        <Bloco
          titulo="Parados há mais de 2 meses"
          icone="alerta"
          dica="No ar há mais de 60 dias e sem nenhuma visita nesse período. Candidatos a baixar preço, refazer foto ou devolver ao proprietário."
          acao={
            <Link href="/painel/imoveis" className="botao limpo pequeno">
              Ver imóveis
              <Icone nome="seta-direita" tamanho={14} />
            </Link>
          }
        >
          <div className="bloco-corpo justo">
            {parados.length === 0 ? (
              <Vazio
                icone="certo"
                titulo="Nenhum imóvel parado"
                linha="Todos tiveram visita nos últimos dois meses."
              />
            ) : (
              <ul className="linhas">
                <ListaQueRecolhe
                  itens={parados}
                  quantas={5}
                  nome="imóveis"
                  feminino={false}
                  desenhar={(imovel) => (
                    <li key={imovel.id}>
                      <Link href="/painel/imoveis" className="linha">
                        <span className="linha-corpo">
                          <span className="linha-titulo">{imovel.titulo}</span>
                          <span className="linha-apoio">
                            <span>{imovel.codigo}</span>
                            <span>
                              {imovel.bairro}, {imovel.cidade}
                            </span>
                          </span>
                        </span>
                        <span className="linha-fim">
                          <span className="linha-valor">
                            {reais(imovel.preco)}
                            <small>{plural(diasNoAr(imovel), 'dia no ar', 'dias no ar')}</small>
                          </span>
                        </span>
                      </Link>
                    </li>
                  )}
                />
              </ul>
            )}
          </div>
        </Bloco>
        </div>

        <div className="pilha col-5 estica">
        {/* ---------- funil ---------- */}
        {pode('gerir-negocio') && (
          <Bloco
            className="estica"
            titulo="Funil de venda"
            icone="funil"
            dica="Quantos negócios estão em cada etapa. Passe o mouse para ver o valor."
            acao={
              <Link href="/painel/negocios" className="botao limpo pequeno">
                Abrir
                <Icone nome="seta-direita" tamanho={14} />
              </Link>
            }
          >
            {funil.every((f) => f.valor === 0) ? (
              <Vazio icone="funil" titulo="Nenhum negócio aberto" />
            ) : (
              <Barras itens={funil} />
            )}
          </Bloco>
        )}

        {/* ---------- mais vistos ---------- */}
        <Bloco
          className="estica"
          titulo="Mais vistos no site"
          icone="olho"
          dica="Visualizações da ficha no site público, desde o cadastro."
        >
          {maisVistos.length === 0 ? (
            <Vazio icone="olho" titulo="Nenhum imóvel no ar" />
          ) : (
            <Barras itens={maisVistos} formatar={(n) => n.toLocaleString('pt-BR')} />
          )}
        </Bloco>
        </div>
      </div>

      {deHoje.length === 0 && daFrente.length > 0 && (
        <p className="nota">
          Nada marcado para hoje. A próxima visita é {quando(daFrente[0].data, hoje)}, às{' '}
          {daFrente[0].hora}.
        </p>
      )}

      {membro?.nivel === 'corretor' && (
        <p className="nota">
          Você está vendo só a sua carteira: {noAr.length} imóveis no ar,{' '}
          {dados.pessoas.length} pessoas e {dados.negocios.filter((n) => n.ativo).length} negócios.
          O dono vê a corretora inteira.
        </p>
      )}

      {membro?.nivel === 'atendimento' && (
        <p className="nota">
          No atendimento você marca visita e cadastra interessado de qualquer imóvel. Valores de
          comissão, aluguel e repasse não aparecem para este nível.
        </p>
      )}
    </Tela>
  )
}
