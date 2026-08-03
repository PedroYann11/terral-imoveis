'use client'

import Link from 'next/link'
import CartaoImovel from '@/components/CartaoImovel'
import MapaImoveis from '@/components/MapaImoveis'
import Parallax from '@/components/Parallax'
import PlantaViva from '@/components/PlantaViva'
import Revelar from '@/components/Revelar'
import { useLoja } from '@/lib/useLoja'
import { hojeISO } from '@/lib/masks'

const PASSOS = [
  {
    numero: '01',
    titulo: 'Escolhe no mapa',
    texto:
      'Cada imóvel tem um alfinete no lugar exato. Dá para ver a distância até a escola, o hospital e o trabalho antes de sair de casa.',
  },
  {
    numero: '02',
    titulo: 'Marca o horário',
    texto:
      'A agenda mostra só os horários que a equipe tem livres de verdade. Você escolhe um e recebe o número do protocolo na hora.',
  },
  {
    numero: '03',
    titulo: 'Visita com o corretor',
    texto:
      'Um corretor abre a casa no horário combinado e vai junto. Se não servir, ele já leva a chave do próximo da sua lista.',
  },
]

export default function PaginaInicial() {
  const { imoveis, visitas } = useLoja()
  const ativos = imoveis.filter((i) => i.ativo)
  const disponiveis = ativos.filter((i) => i.disponivel)
  const destaques = [...disponiveis].sort((a, b) => b.visualizacoes - a.visualizacoes).slice(0, 3)
  const cidades = new Set(ativos.map((i) => i.cidade))
  const mes = hojeISO().slice(0, 7)
  const visitasDoMes = visitas.filter((v) => v.data.startsWith(mes) && v.status !== 'cancelada').length

  return (
    <>
      <section className="heroi">
        <div className="heroi-texto">
          <span className="olho">Juazeiro do Norte · Crato · Barbalha</span>
          <h1>
            Ver a casa vale
            <em>mais que a foto</em>
          </h1>
          <p className="heroi-linha">
            Todo imóvel daqui está no mapa, no ponto certo. Você olha a rua, escolhe
            o horário que a equipe tem livre e a gente abre a porta.
          </p>
          <div className="heroi-acoes">
            <Link href="/imoveis" className="botao">
              Ver imóveis
            </Link>
            <a href="#mapa" className="botao contorno">
              Abrir o mapa
            </a>
          </div>
          <div className="heroi-numeros">
            <div>
              <b>{disponiveis.length}</b>
              <span>imóveis disponíveis</span>
            </div>
            <div>
              <b>{cidades.size}</b>
              <span>cidades do Cariri</span>
            </div>
            <div>
              <b>{visitasDoMes}</b>
              <span>visitas marcadas no mês</span>
            </div>
          </div>
        </div>

        <div className="heroi-palco">
          <Parallax fator={0.06} className="heroi-parallax">
            <PlantaViva />
          </Parallax>
          <span className="heroi-legenda">Estudo preliminar · CAR-104</span>
        </div>
      </section>

      <section className="secao">
        <div className="envelope">
          <div className="cabeca-secao">
            <div>
              <span className="olho">Os mais procurados</span>
              <h2 className="titulo-secao">Onde todo mundo para primeiro</h2>
            </div>
            <p>
              Ordenados pelas visualizações da semana. O painel atualiza a lista
              sozinho quando outro imóvel passa na frente.
            </p>
          </div>

          <div className="grade-imoveis">
            {destaques.map((imovel, indice) => (
              <Revelar key={imovel.id} atraso={indice * 90}>
                <CartaoImovel imovel={imovel} />
              </Revelar>
            ))}
          </div>
        </div>
      </section>

      <section className="secao escura" id="mapa">
        <div className="envelope">
          <div className="cabeca-secao">
            <div>
              <span className="olho">Todos no mapa</span>
              <h2 className="titulo-secao">Onde cada um fica</h2>
            </div>
            <p>
              Clique na lista para acender o alfinete, ou no alfinete para achar o
              imóvel na lista. Dois cliques abrem a página completa.
            </p>
          </div>
          <MapaImoveis imoveis={disponiveis} />
        </div>
      </section>

      <section className="secao clara">
        <div className="envelope">
          <div className="cabeca-secao">
            <div>
              <span className="olho">Como funciona a visita</span>
              <h2 className="titulo-secao">Três passos, nesta ordem</h2>
            </div>
          </div>

          <div className="grade-imoveis">
            {PASSOS.map((passo, indice) => (
              <Revelar key={passo.numero} atraso={indice * 90}>
                <div style={{ borderTop: '2px solid var(--destaque)', paddingTop: 18 }}>
                  <span
                    style={{
                      fontFamily: 'var(--dado)',
                      fontSize: 13,
                      letterSpacing: '0.18em',
                      color: 'var(--texto-suave)',
                    }}
                  >
                    {passo.numero}
                  </span>
                  <h3 style={{ fontSize: 24, textTransform: 'uppercase', margin: '10px 0 10px' }}>
                    {passo.titulo}
                  </h3>
                  <p style={{ color: 'var(--texto-suave)' }}>{passo.texto}</p>
                </div>
              </Revelar>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
