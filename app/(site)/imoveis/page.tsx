'use client'

import { Suspense, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Cabecalho from '@/components/site/Cabecalho'
import CartaoImovel from '@/components/site/CartaoImovel'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import { useArmazem } from '@/lib/dados/armazem'
import { reais, plural } from '@/lib/formato'
import {
  buscaDoFiltro,
  FILTRO_VAZIO,
  filtroDaBusca,
  imoveisPublicos,
  NOME_TIPO_PLURAL,
  peneirar,
} from '@/lib/vitrine'
import type { Filtro } from '@/lib/vitrine'
import type { TipoImovel } from '@/lib/tipos'

type Ordem = 'novos' | 'barato' | 'caro' | 'area'

const TIPOS: TipoImovel[] = ['casa', 'apartamento', 'terreno', 'comercial', 'rural']

const ORDENS: Array<[Ordem, string]> = [
  ['novos', 'Mais recentes'],
  ['barato', 'Menor preço'],
  ['caro', 'Maior preço'],
  ['area', 'Maior área'],
]

export default function PaginaImoveis() {
  return (
    <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
      <Lista />
    </Suspense>
  )
}

function Lista() {
  const { dados } = useArmazem()
  const busca = useSearchParams()
  const ir = useRouter()
  const [ordem, definirOrdem] = useState<Ordem>('novos')

  const todos = useMemo(() => imoveisPublicos(dados), [dados])
  const f = useMemo(() => filtroDaBusca(new URLSearchParams(busca.toString())), [busca])

  const cidades = useMemo(
    () => [...new Set(todos.map((i) => i.cidade))].sort(),
    [todos],
  )

  const lista = useMemo(() => {
    const peneirada = peneirar(todos, f)
    const copia = [...peneirada]
    if (ordem === 'barato') copia.sort((a, b) => a.preco - b.preco)
    else if (ordem === 'caro') copia.sort((a, b) => b.preco - a.preco)
    else if (ordem === 'area') copia.sort((a, b) => b.area - a.area)
    else copia.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
    return copia
  }, [todos, f, ordem])

  const trocar = (mudanca: Partial<Filtro>) => ir.push(`/imoveis${buscaDoFiltro({ ...f, ...mudanca })}`)

  const filtrando = JSON.stringify(f) !== JSON.stringify(FILTRO_VAZIO)

  const faixa = f.finalidade === 'aluguel' ? [1000, 1500, 2500, 4000] : [250000, 400000, 600000, 900000]

  return (
    <>
      <Cabecalho />

      <div className="cabeca-pagina">
        <div className="dentro">
          <span className="secao-chapeu">
            {f.finalidade === 'aluguel'
              ? 'Para alugar'
              : f.finalidade === 'venda'
                ? 'À venda'
                : 'Tudo o que temos'}
          </span>
          <h1>
            {f.cidade ? `Imóveis em ${f.cidade}` : 'Imóveis no Cariri'}
            {f.tipo && ` · ${NOME_TIPO_PLURAL[f.tipo]}`}
          </h1>
          <p>{plural(lista.length, 'imóvel encontrado', 'imóveis encontrados')}</p>
        </div>
      </div>

      <div className="dentro">
        <div className="peneira">
          <label className="peneira-busca">
            <Icone nome="busca" tamanho={17} />
            <input
              value={f.termo}
              onChange={(e) => trocar({ termo: e.target.value })}
              placeholder="Bairro, rua, código ou palavra do anúncio"
              aria-label="Buscar imóvel"
            />
          </label>

          <div className="peneira-escolhas">
            <select
              value={f.finalidade}
              onChange={(e) => trocar({ finalidade: e.target.value as Filtro['finalidade'] })}
              aria-label="Venda ou aluguel"
            >
              <option value="">Venda e aluguel</option>
              <option value="venda">Só venda</option>
              <option value="aluguel">Só aluguel</option>
            </select>

            <select
              value={f.cidade}
              onChange={(e) => trocar({ cidade: e.target.value })}
              aria-label="Cidade"
            >
              <option value="">Todas as cidades</option>
              {cidades.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={f.tipo}
              onChange={(e) => trocar({ tipo: e.target.value as Filtro['tipo'] })}
              aria-label="Tipo de imóvel"
            >
              <option value="">Todos os tipos</option>
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {NOME_TIPO_PLURAL[t]}
                </option>
              ))}
            </select>

            <select
              value={f.quartos}
              onChange={(e) => trocar({ quartos: Number(e.target.value) })}
              aria-label="Quartos"
            >
              <option value={0}>Quartos</option>
              {[1, 2, 3, 4].map((q) => (
                <option key={q} value={q}>
                  {q}+ quartos
                </option>
              ))}
            </select>

            <select
              value={f.precoAte}
              onChange={(e) => trocar({ precoAte: Number(e.target.value) })}
              aria-label="Preço máximo"
            >
              <option value={0}>Qualquer valor</option>
              {faixa.map((v) => (
                <option key={v} value={v}>
                  até {reais(v)}
                </option>
              ))}
            </select>

            <select
              value={ordem}
              onChange={(e) => definirOrdem(e.target.value as Ordem)}
              aria-label="Ordenar"
            >
              {ORDENS.map(([id, nome]) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}
            </select>

            {filtrando && (
              <button type="button" className="botao limpo" onClick={() => ir.push('/imoveis')}>
                <Icone nome="fechar" tamanho={15} />
                Limpar
              </button>
            )}
          </div>
        </div>

        <section className="secao" style={{ paddingTop: 'var(--e-5)' }}>
          {lista.length === 0 ? (
            <Vazio
              icone="busca"
              titulo="Nenhum imóvel com esses filtros"
              linha="Tente tirar um filtro, ou fale com a gente: nem tudo o que temos está no site."
            />
          ) : (
            <div className="grade-cartoes">
              {lista.map((i) => (
                <CartaoImovel key={i.id} imovel={i} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  )
}
