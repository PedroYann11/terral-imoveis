'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import Cabecalho from '@/components/site/Cabecalho'
import Heroi from '@/components/site/Heroi'
import BuscaImovel from '@/components/site/BuscaImovel'
import CartaoImovel from '@/components/site/CartaoImovel'
import Icone from '@/components/base/Icone'
import { useArmazem } from '@/lib/dados/armazem'
import { imoveisPublicos, NOME_TIPO_PLURAL } from '@/lib/vitrine'
import { linkWhatsapp } from '@/lib/mensagens'
import { diferencaDias, hojeISO, plural } from '@/lib/formato'
import type { NomeIcone } from '@/components/base/Icone'
import type { TipoImovel } from '@/lib/tipos'

const TIPOS: TipoImovel[] = ['casa', 'apartamento', 'terreno', 'comercial', 'rural']

const ICONE_DO_TIPO: Record<TipoImovel, NomeIcone> = {
  casa: 'casa',
  apartamento: 'predio',
  terreno: 'terreno',
  comercial: 'loja',
  rural: 'campo',
}

export default function Capa() {
  const { dados } = useArmazem()
  const a = dados.aparencia

  const lista = useMemo(() => imoveisPublicos(dados), [dados])

  const destaques = useMemo(() => {
    const marcados = lista.filter((i) => i.destaque && i.fotos.length)
    return (marcados.length >= 3 ? marcados : lista.filter((i) => i.fotos.length)).slice(0, 5)
  }, [lista])

  const cidades = useMemo(() => {
    const conta = new Map<string, number>()
    lista.forEach((i) => conta.set(i.cidade, (conta.get(i.cidade) ?? 0) + 1))
    return [...conta.entries()].sort((x, y) => y[1] - x[1])
  }, [lista])

  const novidades = useMemo(
    () =>
      [...lista]
        .filter((i) => !i.destaque)
        .sort((x, y) => y.criadoEm.localeCompare(x.criadoEm))
        .slice(0, 6),
    [lista],
  )

  const porTipo = useMemo(() => {
    const conta = new Map<TipoImovel, number>()
    lista.forEach((i) => conta.set(i.tipo, (conta.get(i.tipo) ?? 0) + 1))
    return TIPOS.filter((t) => conta.get(t)).map((t) => [t, conta.get(t) ?? 0] as const)
  }, [lista])

  const depoimentos = a.depoimentos.filter((d) => d.publicado && d.texto.trim())

  const anos = useMemo(() => {
    const maisAntigo = [...dados.membros].sort((x, y) => x.entrouEm.localeCompare(y.entrouEm))[0]
    return Math.max(1, Math.floor(diferencaDias(maisAntigo?.entrouEm ?? hojeISO(), hojeISO()) / 365))
  }, [dados.membros])

  return (
    <>
      <Cabecalho sobreposto />

      <Heroi destaques={destaques} titulo={a.heroiTitulo} linha={a.heroiLinha} />

      <div className="faixa-busca">
        <div className="dentro">
          <BuscaImovel cidades={cidades.map(([c]) => c)} flutuante />
        </div>
      </div>

      <section className="dentro numeros-site">
        <div>
          <b>{lista.length}</b>
          <small>imóveis à venda e para alugar agora</small>
        </div>
        <div>
          <b>{cidades.length}</b>
          <small>cidades do Cariri</small>
        </div>
        <div>
          <b>{anos} anos</b>
          <small>de corretora na praça</small>
        </div>
        <div>
          <b>{dados.membros.filter((m) => m.ativo && m.creci).length}</b>
          <small>corretores com CRECI</small>
        </div>
      </section>

      <section className="dentro secao">
        <header className="secao-topo">
          <div>
            <span className="secao-chapeu">Escolhidos a dedo</span>
            <h2>Os que a gente mostraria primeiro</h2>
          </div>
          <Link href="/imoveis" className="botao contorno">
            Ver todos os {lista.length}
            <Icone nome="seta-direita" tamanho={16} />
          </Link>
        </header>

        <div className="grade-cartoes">
          {destaques.slice(0, 3).map((i) => (
            <CartaoImovel key={i.id} imovel={i} />
          ))}
        </div>
      </section>

      <section className="faixa-cidades">
        <div className="dentro secao">
          <header className="secao-topo">
            <div>
              <span className="secao-chapeu">Por onde começar</span>
              <h2>Procure pela cidade</h2>
            </div>
          </header>

          <div className="cidades">
            {cidades.map(([cidade, quantos]) => (
              <Link key={cidade} href={`/imoveis?cidade=${encodeURIComponent(cidade)}`}>
                <b>{cidade}</b>
                <small>{plural(quantos, 'imóvel', 'imóveis')}</small>
                <Icone nome="seta-direita" tamanho={18} />
              </Link>
            ))}
          </div>

          <div className="tipos">
            {porTipo.map(([tipo, quantos]) => (
              <Link key={tipo} href={`/imoveis?tipo=${tipo}`}>
                <Icone nome={ICONE_DO_TIPO[tipo]} tamanho={18} />
                {NOME_TIPO_PLURAL[tipo]}
                <b>{quantos}</b>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="dentro secao">
        <header className="secao-topo">
          <div>
            <span className="secao-chapeu">Entraram agora</span>
            <h2>Novidades da semana</h2>
          </div>
          <Link href="/imoveis" className="botao contorno">
            Ver a lista inteira
            <Icone nome="seta-direita" tamanho={16} />
          </Link>
        </header>

        <div className="grade-cartoes">
          {novidades.map((i) => (
            <CartaoImovel key={i.id} imovel={i} />
          ))}
        </div>
      </section>

      {depoimentos.length > 0 && (
        <section className="faixa-depoimentos">
          <div className="dentro secao">
            <header className="secao-topo">
              <div>
                <span className="secao-chapeu">Quem já comprou e já alugou</span>
                <h2>O que dizem de nós</h2>
              </div>
            </header>
            <div className="depoimentos-site">
              {depoimentos.map((d) => (
                <blockquote key={d.id}>
                  <Icone nome="estrela" tamanho={18} />
                  <p>{d.texto}</p>
                  <cite>
                    {d.nome}
                    <small>{d.cidade}</small>
                  </cite>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="chamada">
        <div className="dentro">
          <div>
            <h2>Tem imóvel para vender ou alugar?</h2>
            <p>
              A gente avalia sem compromisso, fotografa, anuncia e cuida do aluguel do começo ao
              fim — inclusive do repasse, que cai todo mês na data combinada.
            </p>
          </div>
          <div className="chamada-botoes">
            <a
              className="botao destaque grande"
              href={linkWhatsapp(a.whatsapp, 'Olá! Tenho um imóvel e queria uma avaliação.')}
              target="_blank"
              rel="noreferrer"
            >
              <Icone nome="whatsapp" tamanho={18} />
              Quero uma avaliação
            </a>
            <Link className="botao claro grande" href="/contato">
              Conhecer a corretora
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
