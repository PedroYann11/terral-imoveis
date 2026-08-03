import Link from 'next/link'
import { FOTO_RESERVA } from '@/lib/fotos'
import { reais } from '@/lib/masks'
import type { Imovel } from '@/lib/tipos'

const RESUMO: Record<string, (i: Imovel) => string> = {
  terreno: (i) => `${i.area} m² de terreno`,
  comercial: (i) => `${i.area} m² · ${i.vagas} vagas`,
}

export function fichaTecnica(imovel: Imovel): string {
  const especifico = RESUMO[imovel.tipo]
  if (especifico) return especifico(imovel)
  return `${imovel.quartos} quartos · ${imovel.banheiros} banheiros · ${imovel.area} m²`
}

export default function CartaoImovel({ imovel }: { imovel: Imovel }) {
  const capa = imovel.fotos?.[0] || FOTO_RESERVA
  const aluguel = imovel.finalidade === 'aluguel'

  return (
    <article className="cartao">
      <Link href={`/imoveis/${imovel.id}`} aria-label={`Ver ${imovel.titulo}`}>
        <div className="cartao-foto">
          <img src={capa} alt={`Foto de ${imovel.titulo}`} loading="lazy" />
          <span className={`selo ${aluguel ? 'sol' : ''} ${imovel.disponivel ? '' : 'reservado'}`}>
            {imovel.disponivel ? (aluguel ? 'Aluguel' : 'Venda') : 'Reservado'}
          </span>
          <span className="cartao-codigo">{imovel.codigo}</span>
        </div>
      </Link>

      <div className="cartao-corpo">
        <span className="cartao-local">
          {imovel.bairro} · {imovel.cidade}
        </span>
        <h3>
          <Link href={`/imoveis/${imovel.id}`}>{imovel.titulo}</Link>
        </h3>
        <div className="cartao-preco">
          {reais(imovel.preco)}
          {aluguel && <small> /mês</small>}
        </div>
        <div className="ficha">
          <span>{fichaTecnica(imovel)}</span>
        </div>
      </div>
    </article>
  )
}
