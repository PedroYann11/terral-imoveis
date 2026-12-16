'use client'

import Link from 'next/link'
import Icone from '@/components/base/Icone'
import { pequena, reservaDe } from '@/lib/fotos'
import { numero, reais } from '@/lib/formato'
import { NOME_TIPO } from '@/lib/vitrine'
import type { ImovelPublico } from '@/lib/vitrine'

/** O cartão da grade. Foto, preço, bairro e os três números que decidem. */
export default function CartaoImovel({ imovel }: { imovel: ImovelPublico }) {
  const capa = imovel.fotos[0] ? pequena(imovel.fotos[0]) : reservaDe(imovel.id)

  return (
    <article className="cartao">
      <Link href={`/imovel/${imovel.codigo}`} className="cartao-foto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={capa} alt={imovel.titulo} loading="lazy" />
        <span className="cartao-etiquetas">
          <b>{imovel.finalidade === 'venda' ? 'Venda' : 'Aluguel'}</b>
          {imovel.situacao === 'reservado' && <i>Reservado</i>}
        </span>
        <span className="cartao-fotos">
          <Icone nome="foto" tamanho={13} />
          {imovel.fotos.length}
        </span>
      </Link>

      <div className="cartao-corpo">
        <p className="cartao-onde">
          {NOME_TIPO[imovel.tipo]} · {imovel.regiao}
        </p>
        <h3>
          <Link href={`/imovel/${imovel.codigo}`}>{imovel.titulo}</Link>
        </h3>

        <p className="cartao-preco">
          {reais(imovel.preco)}
          {imovel.finalidade === 'aluguel' && <i>/mês</i>}
          {imovel.condominio > 0 && <small>+ {reais(imovel.condominio)} de condomínio</small>}
        </p>

        <ul className="cartao-numeros">
          {imovel.quartos > 0 && (
            <li>
              <Icone nome="cama" tamanho={15} />
              {imovel.quartos} {imovel.quartos === 1 ? 'quarto' : 'quartos'}
            </li>
          )}
          {imovel.banheiros > 0 && (
            <li>
              <Icone nome="banho" tamanho={15} />
              {imovel.banheiros}
            </li>
          )}
          {imovel.vagas > 0 && (
            <li>
              <Icone nome="carro" tamanho={15} />
              {imovel.vagas}
            </li>
          )}
          <li>
            <Icone nome="regua" tamanho={15} />
            {numero(imovel.area)} m²
          </li>
        </ul>
      </div>
    </article>
  )
}
