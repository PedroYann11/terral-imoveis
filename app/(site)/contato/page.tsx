'use client'

import dynamic from 'next/dynamic'
import { useMemo } from 'react'
import Cabecalho from '@/components/site/Cabecalho'
import Icone from '@/components/base/Icone'
import { useArmazem } from '@/lib/dados/armazem'
import { equipePublica, imoveisPublicos } from '@/lib/vitrine'
import { linkWhatsapp } from '@/lib/mensagens'
import { diferencaDias, hojeISO, iniciais, telefone as formatarTelefone } from '@/lib/formato'

const Mapa = dynamic(() => import('@/components/base/Mapa'), {
  ssr: false,
  loading: () => <div className="mapa-espera" />,
})

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export default function PaginaContato() {
  const { dados } = useArmazem()
  const a = dados.aparencia

  const equipe = useMemo(() => equipePublica(dados), [dados])
  const lista = useMemo(() => imoveisPublicos(dados), [dados])

  // O alfinete da loja: o ponto médio da carteira é uma mentira útil num
  // mapa de demonstração, então usa-se o imóvel mais central de Juazeiro.
  const ponto = lista.find((i) => i.cidade === 'Juazeiro do Norte') ?? lista[0]

  return (
    <>
      <Cabecalho />

      <div className="cabeca-pagina">
        <div className="dentro">
          <span className="secao-chapeu">A corretora</span>
          <h1>{a.nomeFantasia}</h1>
          <p>{a.creci}</p>
        </div>
      </div>

      <section className="dentro secao contato-grade">
        <div>
          <h2>Quem somos</h2>
          <p className="contato-texto">{a.sobre}</p>

          <div className="contato-botoes">
            <a
              className="botao destaque"
              href={linkWhatsapp(a.whatsapp, 'Olá! Vim pelo site.')}
              target="_blank"
              rel="noreferrer"
            >
              <Icone nome="whatsapp" tamanho={16} />
              {formatarTelefone(a.whatsapp)}
            </a>
            {a.whatsapp2 && (
              <a
                className="botao contorno"
                href={linkWhatsapp(a.whatsapp2, 'Olá! Vim pelo site.')}
                target="_blank"
                rel="noreferrer"
              >
                <Icone nome="whatsapp" tamanho={16} />
                {formatarTelefone(a.whatsapp2)}
              </a>
            )}
          </div>

          <ul className="contato-lista">
            <li>
              <Icone nome="mapa" tamanho={16} />
              {a.endereco}
            </li>
            <li>
              <Icone nome="telefone" tamanho={16} />
              {formatarTelefone(a.telefone)}
            </li>
            <li>
              <Icone nome="email" tamanho={16} />
              {a.email}
            </li>
          </ul>

          <h3 className="contato-sub">Horário de atendimento</h3>
          <ul className="contato-horarios">
            {[...a.horarios]
              .sort((x, y) => x.dia - y.dia)
              .map((h) => (
                <li key={h.dia} className={h.aberto ? '' : 'fechado'}>
                  <b>{DIAS[h.dia]}</b>
                  <span>
                    {h.aberto
                      ? `${h.inicio.replace(':00', 'h')} às ${h.fim.replace(':00', 'h')}`
                      : 'fechado'}
                  </span>
                </li>
              ))}
          </ul>
        </div>

        <div>
          {ponto && (
            <Mapa
              className="mapa-imovel"
              pontos={[
                {
                  id: 'loja',
                  lat: ponto.lat,
                  lng: ponto.lng,
                  titulo: a.nomeFantasia,
                  etiqueta: 'T',
                },
              ]}
              zoom={14}
            />
          )}
          <p className="imovel-linha" style={{ marginTop: 'var(--e-3)' }}>
            Estacionamento na porta. Se preferir, a gente vai até o imóvel.
          </p>
        </div>
      </section>

      <section className="faixa-cidades">
        <div className="dentro secao">
          <header className="secao-topo">
            <div>
              <span className="secao-chapeu">Quem atende</span>
              <h2>A equipe</h2>
            </div>
          </header>

          <div className="equipe-site">
            {equipe.map((m) => (
              <article key={m.id}>
                <span className="equipe-bolha" style={{ background: m.cor }}>
                  {iniciais(m.nome)}
                </span>
                <b>{m.nome}</b>
                <small>{m.creci}</small>
                <small>
                  {Math.max(1, Math.floor(diferencaDias(m.desde, hojeISO()) / 365))} anos de casa
                </small>
                <a
                  className="botao limpo pequeno"
                  href={linkWhatsapp(m.telefone, `Olá, ${m.nome.split(' ')[0]}! Vim pelo site.`)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icone nome="whatsapp" tamanho={14} />
                  Falar
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
