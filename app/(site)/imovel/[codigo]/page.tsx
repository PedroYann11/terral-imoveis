'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { use, useMemo, useState } from 'react'
import Cabecalho from '@/components/site/Cabecalho'
import CartaoImovel from '@/components/site/CartaoImovel'
import MarcarVisita from '@/components/site/MarcarVisita'
import Icone from '@/components/base/Icone'
import { useArmazem } from '@/lib/dados/armazem'
import { imoveisPublicos, imovelPublico, NOME_TIPO } from '@/lib/vitrine'
import { linkWhatsapp } from '@/lib/mensagens'
import { pequena, reservaDe } from '@/lib/fotos'
import { numero, reais, quando } from '@/lib/formato'

const Mapa = dynamic(() => import('@/components/base/Mapa'), {
  ssr: false,
  loading: () => <div className="mapa-espera" />,
})

export default function PaginaImovel({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = use(params)
  const { dados, carregado } = useArmazem()
  const [foto, definirFoto] = useState(0)

  const imovel = useMemo(() => imovelPublico(dados, codigo), [dados, codigo])

  const parecidos = useMemo(() => {
    if (!imovel) return []
    return imoveisPublicos(dados)
      .filter(
        (i) =>
          i.id !== imovel.id &&
          i.finalidade === imovel.finalidade &&
          (i.cidade === imovel.cidade || i.tipo === imovel.tipo),
      )
      .sort(
        (a, b) =>
          Math.abs(a.preco - imovel.preco) - Math.abs(b.preco - imovel.preco),
      )
      .slice(0, 3)
  }, [dados, imovel])

  if (!imovel) {
    return (
      <>
        <Cabecalho />
        <div className="dentro secao vazio-pagina">
          <h1>Esse imóvel saiu do ar</h1>
          <p>
            {carregado
              ? 'Pode ter sido vendido, alugado ou tirado do site. Veja o que está disponível agora.'
              : 'Carregando…'}
          </p>
          <Link className="botao destaque" href="/imoveis">
            Ver os imóveis disponíveis
          </Link>
        </div>
      </>
    )
  }

  const a = dados.aparencia
  const texto = `Olá! Vi o ${imovel.titulo} (${imovel.codigo}) no site e queria saber mais.`

  return (
    <>
      <Cabecalho />

      <div className="dentro migalhas">
        <Link href="/imoveis">Imóveis</Link>
        <Icone nome="seta-direita" tamanho={13} />
        <Link href={`/imoveis?cidade=${encodeURIComponent(imovel.cidade)}`}>{imovel.cidade}</Link>
        <Icone nome="seta-direita" tamanho={13} />
        <span>{imovel.codigo}</span>
      </div>

      <section className="dentro galeria">
        <div className="galeria-grande">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imovel.fotos[foto] ?? reservaDe(imovel.id)}
            alt={imovel.titulo}
            onError={(e) => {
              e.currentTarget.src = reservaDe(imovel.id)
            }}
          />
          {imovel.fotos.length > 1 && (
            <>
              <button
                type="button"
                className="galeria-seta esquerda"
                onClick={() => definirFoto((f) => (f - 1 + imovel.fotos.length) % imovel.fotos.length)}
                aria-label="Foto anterior"
              >
                <Icone nome="seta-esquerda" tamanho={18} />
              </button>
              <button
                type="button"
                className="galeria-seta direita"
                onClick={() => definirFoto((f) => (f + 1) % imovel.fotos.length)}
                aria-label="Próxima foto"
              >
                <Icone nome="seta-direita" tamanho={18} />
              </button>
              <span className="galeria-conta">
                <Icone nome="foto" tamanho={13} />
                {foto + 1} de {imovel.fotos.length}
              </span>
            </>
          )}
        </div>

        {imovel.fotos.length > 1 && (
          <div className="galeria-tira">
            {imovel.fotos.map((f, i) => (
              <button
                key={`${f}-${i}`}
                type="button"
                className={i === foto ? 'atual' : ''}
                onClick={() => definirFoto(i)}
                aria-label={`Foto ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pequena(f)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="dentro imovel-grade">
        <main className="imovel-corpo">
          <header className="imovel-topo">
            <span className="imovel-etiquetas">
              <b>{imovel.finalidade === 'venda' ? 'À venda' : 'Para alugar'}</b>
              <i>{NOME_TIPO[imovel.tipo]}</i>
              {imovel.situacao === 'reservado' && <u>Reservado</u>}
            </span>
            <h1>{imovel.titulo}</h1>
            <p className="imovel-onde">
              <Icone nome="mapa" tamanho={15} />
              {imovel.regiao}
              <span className="imovel-codigo">{imovel.codigo}</span>
            </p>
          </header>

          <ul className="imovel-numeros">
            {imovel.quartos > 0 && (
              <li>
                <Icone nome="cama" tamanho={18} />
                <b>{imovel.quartos}</b>
                <small>
                  {imovel.suites === imovel.quartos
                    ? 'quartos, todos suíte'
                    : imovel.quartos === 1
                      ? 'quarto'
                      : 'quartos'}
                </small>
              </li>
            )}
            {imovel.suites > 0 && imovel.suites < imovel.quartos && (
              <li>
                <Icone nome="cama" tamanho={18} />
                <b>{imovel.suites}</b>
                <small>{imovel.suites === 1 ? 'suíte' : 'suítes'}</small>
              </li>
            )}
            {imovel.banheiros > 0 && (
              <li>
                <Icone nome="banho" tamanho={18} />
                <b>{imovel.banheiros}</b>
                <small>banheiros</small>
              </li>
            )}
            {imovel.vagas > 0 && (
              <li>
                <Icone nome="carro" tamanho={18} />
                <b>{imovel.vagas}</b>
                <small>vagas</small>
              </li>
            )}
            <li>
              <Icone nome="regua" tamanho={18} />
              <b>{numero(imovel.area)}</b>
              <small>m² construídos</small>
            </li>
            {imovel.areaTerreno > imovel.area && (
              <li>
                <Icone nome="terreno" tamanho={18} />
                <b>{numero(imovel.areaTerreno)}</b>
                <small>m² de terreno</small>
              </li>
            )}
          </ul>

          <section className="imovel-bloco">
            <h2>Sobre o imóvel</h2>
            <p>{imovel.descricao}</p>
            {imovel.destaques.length > 0 && (
              <ul className="imovel-destaques">
                {imovel.destaques.map((d) => (
                  <li key={d}>
                    <Icone nome="certo" tamanho={14} />
                    {d}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="imovel-bloco">
            <h2>Onde fica</h2>
            <p className="imovel-linha">
              O endereço completo é passado na visita. O alfinete mostra a região.
            </p>
            <Mapa
              className="mapa-imovel"
              pontos={[
                {
                  id: imovel.id,
                  lat: imovel.lat,
                  lng: imovel.lng,
                  titulo: imovel.titulo,
                  etiqueta: imovel.finalidade === 'venda' ? 'V' : 'A',
                },
              ]}
              zoom={15}
            />
          </section>

          <section className="imovel-bloco">
            <h2>Custos</h2>
            <ul className="imovel-custos">
              <li>
                <small>{imovel.finalidade === 'venda' ? 'Preço' : 'Aluguel'}</small>
                <b>{reais(imovel.preco)}</b>
              </li>
              {imovel.condominio > 0 && (
                <li>
                  <small>Condomínio</small>
                  <b>{reais(imovel.condominio)}</b>
                </li>
              )}
              {imovel.iptu > 0 && (
                <li>
                  <small>IPTU por ano</small>
                  <b>{reais(imovel.iptu)}</b>
                </li>
              )}
            </ul>
            <p className="imovel-linha">Anunciado {quando(imovel.criadoEm)}.</p>
          </section>
        </main>

        <aside className="imovel-lado">
          <div className="imovel-preco">
            <small>{imovel.finalidade === 'venda' ? 'Preço de venda' : 'Aluguel por mês'}</small>
            <b>{reais(imovel.preco)}</b>
            {imovel.condominio > 0 && <i>+ {reais(imovel.condominio)} de condomínio</i>}
          </div>

          <a
            className="botao destaque"
            href={linkWhatsapp(a.whatsapp, texto)}
            target="_blank"
            rel="noreferrer"
          >
            <Icone nome="whatsapp" tamanho={16} />
            Falar sobre este imóvel
          </a>

          <MarcarVisita imovel={imovel} />
        </aside>
      </div>

      {parecidos.length > 0 && (
        <section className="faixa-cidades">
          <div className="dentro secao">
            <header className="secao-topo">
              <div>
                <span className="secao-chapeu">Na mesma faixa</span>
                <h2>Quem viu este, viu estes</h2>
              </div>
            </header>
            <div className="grade-cartoes">
              {parecidos.map((i) => (
                <CartaoImovel key={i.id} imovel={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
