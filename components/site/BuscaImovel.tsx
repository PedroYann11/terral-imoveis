'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Icone from '@/components/base/Icone'
import { reais } from '@/lib/formato'
import { buscaDoFiltro, FILTRO_VAZIO, NOME_TIPO_PLURAL } from '@/lib/vitrine'
import type { Filtro } from '@/lib/vitrine'
import type { TipoImovel } from '@/lib/tipos'

const TIPOS: TipoImovel[] = ['casa', 'apartamento', 'terreno', 'comercial', 'rural']

const FAIXAS_VENDA = [200000, 400000, 600000, 900000, 1500000]
const FAIXAS_ALUGUEL = [1000, 1500, 2500, 4000, 6000]

/**
 * A barra de busca da capa. Quatro escolhas e um botão: o que a pessoa
 * realmente filtra antes de olhar foto. O resto dos filtros mora na
 * página de imóveis, onde há espaço para errar e corrigir.
 */
export default function BuscaImovel({
  cidades,
  inicial = FILTRO_VAZIO,
  flutuante = false,
}: {
  cidades: string[]
  inicial?: Filtro
  flutuante?: boolean
}) {
  const ir = useRouter()
  const [f, definir] = useState<Filtro>(inicial)

  const campo = <C extends keyof Filtro>(chave: C, valor: Filtro[C]) =>
    definir({ ...f, [chave]: valor })

  const faixas = f.finalidade === 'aluguel' ? FAIXAS_ALUGUEL : FAIXAS_VENDA

  return (
    <form
      className={`busca-barra${flutuante ? ' flutuante' : ''}`}
      onSubmit={(e) => {
        e.preventDefault()
        ir.push(`/imoveis${buscaDoFiltro(f)}`)
      }}
    >
      <div className="busca-fim">
        <button
          type="button"
          className={f.finalidade !== 'aluguel' ? 'atual' : ''}
          onClick={() => campo('finalidade', 'venda')}
        >
          Comprar
        </button>
        <button
          type="button"
          className={f.finalidade === 'aluguel' ? 'atual' : ''}
          onClick={() => campo('finalidade', 'aluguel')}
        >
          Alugar
        </button>
      </div>

      <label className="busca-campo">
        <span>Cidade</span>
        <select value={f.cidade} onChange={(e) => campo('cidade', e.target.value)}>
          <option value="">Todo o Cariri</option>
          {cidades.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="busca-campo">
        <span>Tipo</span>
        <select
          value={f.tipo}
          onChange={(e) => campo('tipo', e.target.value as Filtro['tipo'])}
        >
          <option value="">Qualquer um</option>
          {TIPOS.map((t) => (
            <option key={t} value={t}>
              {NOME_TIPO_PLURAL[t]}
            </option>
          ))}
        </select>
      </label>

      <label className="busca-campo">
        <span>Até</span>
        <select value={f.precoAte} onChange={(e) => campo('precoAte', Number(e.target.value))}>
          <option value={0}>Qualquer valor</option>
          {faixas.map((v) => (
            <option key={v} value={v}>
              {reais(v)}
            </option>
          ))}
        </select>
      </label>

      <button type="submit" className="botao destaque busca-botao">
        <Icone nome="busca" tamanho={17} />
        <span>Ver imóveis</span>
      </button>
    </form>
  )
}
