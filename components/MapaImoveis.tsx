'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Mapa, { type Ponto } from './Mapa'
import { FOTO_RESERVA } from '@/lib/fotos'
import { reais } from '@/lib/masks'
import type { Imovel } from '@/lib/tipos'

/** Lista e mapa apontam para o mesmo imóvel: clicar em um destaca o outro. */
export default function MapaImoveis({ imoveis }: { imoveis: Imovel[] }) {
  const [escolhido, setEscolhido] = useState<string>(imoveis[0]?.id ?? '')
  const navegador = useRouter()

  // se o filtro tirou o imóvel selecionado da lista, cai no primeiro visível
  const ativo = imoveis.some((i) => i.id === escolhido) ? escolhido : imoveis[0]?.id ?? ''

  const pontos = useMemo<Ponto[]>(
    () =>
      imoveis.map((i) => ({
        id: i.id,
        lat: i.lat,
        lng: i.lng,
        titulo: i.titulo,
        etiqueta: i.codigo.replace('CAR-', ''),
      })),
    [imoveis],
  )

  if (!imoveis.length) {
    return (
      <div className="vazio">
        <strong>Nenhum imóvel no mapa</strong>
        <p>Cadastre um imóvel com endereço no painel para ele aparecer aqui.</p>
      </div>
    )
  }

  return (
    <div className="mapa-bloco">
      <div className="mapa-lista">
        {imoveis.map((imovel) => (
          <button
            key={imovel.id}
            type="button"
            className="mapa-item"
            aria-current={ativo === imovel.id}
            onClick={() => setEscolhido(imovel.id)}
            onDoubleClick={() => navegador.push(`/imoveis/${imovel.id}`)}
          >
            <img src={imovel.fotos?.[0] || FOTO_RESERVA} alt="" />
            <span>
              <strong>{imovel.titulo}</strong>
              <span>
                {imovel.codigo} · {imovel.bairro}, {imovel.cidade}
                <br />
                {reais(imovel.preco)}
                {imovel.finalidade === 'aluguel' ? '/mês' : ''}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="mapa-tela">
        <Mapa pontos={pontos} ativo={ativo} aoSelecionar={setEscolhido} />
      </div>
    </div>
  )
}
