'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import Icone from '@/components/base/Icone'
import { pequena } from '@/lib/fotos'
import { numero, reais } from '@/lib/formato'
import type { ImovelPublico } from '@/lib/vitrine'

const TEMPO = 7000

/**
 * A capa: foto inteira de um imóvel de verdade, com o título por cima e a
 * ficha dele flutuando num canto. Ela troca sozinha entre os destaques, e
 * a tira de miniaturas diz quantos são e deixa escolher.
 *
 * A foto tem um movimento lento de aproximação enquanto está no ar. Quem
 * pede menos movimento no sistema (`prefers-reduced-motion`) recebe a
 * mesma capa parada — está no CSS, não aqui.
 */
export default function Heroi({
  destaques,
  titulo,
  linha,
}: {
  destaques: ImovelPublico[]
  titulo: string
  linha: string
}) {
  const [atual, definirAtual] = useState(0)
  const [parado, parar] = useState(false)
  const imovel = destaques[atual]

  useEffect(() => {
    if (parado || destaques.length < 2) return
    const t = window.setTimeout(() => definirAtual((a) => (a + 1) % destaques.length), TEMPO)
    return () => window.clearTimeout(t)
  }, [atual, parado, destaques.length])

  if (!imovel) return null

  return (
    <section
      className="heroi"
      onMouseEnter={() => parar(true)}
      onMouseLeave={() => parar(false)}
    >
      <div className="heroi-fundo">
        <AnimatePresence initial={false}>
          <motion.div
            key={imovel.id}
            className="heroi-foto"
            style={{ backgroundImage: `url(${imovel.fotos[0]})` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}
          />
        </AnimatePresence>
        <div className="heroi-veu" />
      </div>

      <div className="heroi-dentro">
        <div className="heroi-texto">
          <span className="heroi-selo">
            <i />
            {destaques.length} imóveis em destaque esta semana
          </span>
          <h1>{titulo}</h1>
          <p>{linha}</p>
        </div>

        <div className="heroi-baixo">
          <AnimatePresence mode="wait">
            <motion.article
              key={imovel.id}
              className="heroi-ficha"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.34, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <span className="heroi-ficha-etiqueta">
                {imovel.finalidade === 'venda' ? 'À venda' : 'Para alugar'}
              </span>
              <h2>{imovel.titulo}</h2>
              <p className="heroi-ficha-onde">
                <Icone nome="mapa" tamanho={14} />
                {imovel.regiao}
              </p>
              <div className="heroi-ficha-linha">
                <strong>
                  {reais(imovel.preco)}
                  {imovel.finalidade === 'aluguel' && <i>/mês</i>}
                </strong>
                <ul>
                  {imovel.quartos > 0 && (
                    <li>
                      <Icone nome="cama" tamanho={14} />
                      {imovel.quartos}
                    </li>
                  )}
                  {imovel.banheiros > 0 && (
                    <li>
                      <Icone nome="banho" tamanho={14} />
                      {imovel.banheiros}
                    </li>
                  )}
                  {imovel.vagas > 0 && (
                    <li>
                      <Icone nome="carro" tamanho={14} />
                      {imovel.vagas}
                    </li>
                  )}
                  <li>
                    <Icone nome="regua" tamanho={14} />
                    {numero(imovel.area)} m²
                  </li>
                </ul>
              </div>
              <Link className="botao destaque" href={`/imovel/${imovel.codigo}`}>
                Ver este imóvel
                <Icone nome="seta-direita" tamanho={16} />
              </Link>
            </motion.article>
          </AnimatePresence>

          <div className="heroi-tira">
            {destaques.map((d, i) => (
              <button
                key={d.id}
                type="button"
                className={`heroi-mini${i === atual ? ' atual' : ''}`}
                onClick={() => definirAtual(i)}
                aria-label={d.titulo}
                aria-current={i === atual}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pequena(d.fotos[0])} alt="" loading="lazy" />
                <span className="heroi-mini-preco">{reais(d.preco)}</span>
                {i === atual && !parado && (
                  <span className="heroi-mini-barra" style={{ animationDuration: `${TEMPO}ms` }} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
