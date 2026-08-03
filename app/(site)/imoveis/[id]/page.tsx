'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import AgendarVisita from '@/components/AgendarVisita'
import Mapa from '@/components/Mapa'
import { fichaTecnica } from '@/components/CartaoImovel'
import { FOTO_RESERVA } from '@/lib/fotos'
import { reais } from '@/lib/masks'
import { registrarVisualizacao } from '@/lib/store'
import { useLoja } from '@/lib/useLoja'

const NOME_TIPO: Record<string, string> = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  terreno: 'Terreno',
  comercial: 'Sala comercial',
  rural: 'Imóvel rural',
}

export default function PaginaImovel({ params }: { params: { id: string } }) {
  const { imoveis } = useLoja()
  const imovel = imoveis.find((i) => i.id === params.id)
  const [foto, setFoto] = useState(0)

  useEffect(() => {
    if (imovel) registrarVisualizacao(imovel.id)
    // conta uma visualização por abertura da página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id])

  const pontos = useMemo(
    () =>
      imovel
        ? [
            {
              id: imovel.id,
              lat: imovel.lat,
              lng: imovel.lng,
              titulo: imovel.titulo,
              etiqueta: imovel.codigo.replace('CAR-', ''),
            },
          ]
        : [],
    [imovel],
  )

  if (!imovel) {
    return (
      <section className="secao">
        <div className="envelope vazio">
          <strong>Imóvel não encontrado</strong>
          <p>Ele pode ter sido vendido ou arquivado no painel.</p>
          <Link href="/imoveis" className="botao contorno" style={{ marginTop: 18 }}>
            Ver a carteira atual
          </Link>
        </div>
      </section>
    )
  }

  const fotos = imovel.fotos?.length ? imovel.fotos : [FOTO_RESERVA]
  const aluguel = imovel.finalidade === 'aluguel'

  return (
    <>
      <div className="envelope imovel-topo">
        <div>
          <nav
            style={{ fontFamily: 'var(--dado)', fontSize: 11, letterSpacing: '0.12em', marginBottom: 14 }}
            aria-label="Trilha"
          >
            <Link href="/imoveis" style={{ color: 'var(--texto-suave)' }}>
              IMÓVEIS
            </Link>
            <span style={{ color: 'var(--texto-suave)' }}> / {imovel.codigo}</span>
          </nav>

          <div className="galeria">
            <div className="galeria-principal">
              <img src={fotos[foto] ?? FOTO_RESERVA} alt={`${imovel.titulo} — foto ${foto + 1}`} />
              <span className={`selo ${aluguel ? 'sol' : ''}`}>{aluguel ? 'Aluguel' : 'Venda'}</span>
            </div>
            {fotos.length > 1 && (
              <div className="galeria-fila">
                {fotos.map((endereco, indice) => (
                  <button
                    key={indice}
                    aria-current={foto === indice}
                    aria-label={`Ver foto ${indice + 1}`}
                    onClick={() => setFoto(indice)}
                  >
                    <img src={endereco} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 34 }}>
            <span className="olho">
              {NOME_TIPO[imovel.tipo] ?? 'Imóvel'} · {imovel.bairro}, {imovel.cidade}
            </span>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 44px)', textTransform: 'uppercase', margin: '14px 0 18px' }}>
              {imovel.titulo}
            </h1>
            <p style={{ maxWidth: '60ch', fontSize: 17 }}>{imovel.descricao}</p>

            {imovel.destaques.length > 0 && (
              <ul className="destaques" style={{ margin: '24px 0 34px' }}>
                {imovel.destaques.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}

            <span className="olho" style={{ marginBottom: 14 }}>
              {imovel.endereco}
            </span>
            <div className="mapa-imovel">
              <Mapa pontos={pontos} ativo={imovel.id} zoom={15} />
            </div>
          </div>
        </div>

        <aside className="imovel-painel">
          <span className="olho">{imovel.codigo}</span>
          <div className="imovel-preco" style={{ marginTop: 12 }}>
            {reais(imovel.preco)}
            {aluguel && <span style={{ fontSize: 15, color: 'var(--texto-suave)' }}> /mês</span>}
          </div>
          {imovel.condominio > 0 && (
            <p style={{ fontFamily: 'var(--dado)', fontSize: 12, color: 'var(--texto-suave)', marginTop: 8 }}>
              Condomínio {reais(imovel.condominio)}
            </p>
          )}

          <div className="especificacoes">
            <div>
              <b>{imovel.quartos || '—'}</b>
              <span>quartos</span>
            </div>
            <div>
              <b>{imovel.banheiros || '—'}</b>
              <span>banheiros</span>
            </div>
            <div>
              <b>{imovel.vagas || '—'}</b>
              <span>vagas</span>
            </div>
            <div>
              <b>{imovel.area}</b>
              <span>m²</span>
            </div>
          </div>

          <h2 style={{ fontSize: 20, textTransform: 'uppercase', marginBottom: 16 }}>Marcar visita</h2>
          <AgendarVisita imovel={imovel} />
        </aside>
      </div>

      <section className="secao">
        <div className="envelope">
          <p style={{ fontFamily: 'var(--dado)', fontSize: 12, color: 'var(--texto-suave)' }}>
            {fichaTecnica(imovel)} · {imovel.visualizacoes} visualizações
          </p>
        </div>
      </section>
    </>
  )
}
