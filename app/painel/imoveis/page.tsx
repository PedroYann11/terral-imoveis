'use client'

import { useMemo, useState } from 'react'
import Tela from '@/components/painel/Tela'
import FichaImovel from '@/components/painel/FichaImovel'
import Icone, { ICONE_TIPO } from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import ListaQueRecolhe from '@/components/base/ListaQueRecolhe'
import { pequena, reservaDe } from '@/lib/fotos'
import { usePainel } from '@/lib/dados/painel'
import { diasNoAr } from '@/lib/consultas'
import { iniciais, plural, reais } from '@/lib/formato'
import type { Imovel, SituacaoImovel } from '@/lib/tipos'

type Peneira = 'todos' | SituacaoImovel

const PENEIRAS: Array<{ id: Peneira; nome: string }> = [
  { id: 'todos', nome: 'Todos' },
  { id: 'disponivel', nome: 'No ar' },
  { id: 'reservado', nome: 'Reservados' },
  { id: 'alugado', nome: 'Alugados' },
  { id: 'vendido', nome: 'Vendidos' },
  { id: 'pausado', nome: 'Pausados' },
]

const NOME_SITUACAO: Record<SituacaoImovel, string> = {
  disponivel: 'no ar',
  reservado: 'reservado',
  vendido: 'vendido',
  alugado: 'alugado',
  pausado: 'pausado',
}

const TOM_SITUACAO: Record<SituacaoImovel, string> = {
  disponivel: 'ok',
  reservado: 'alerta',
  vendido: '',
  alugado: 'info',
  pausado: '',
}

export default function TelaImoveis() {
  const { dados, tudo, acoes, pode, membro } = usePainel()
  const [peneira, definirPeneira] = useState<Peneira>('todos')
  const [busca, definirBusca] = useState('')
  const [finalidade, definirFinalidade] = useState('')
  const [tipo, definirTipo] = useState('')
  const [corretorFiltro, definirCorretor] = useState('')
  const [aberto, abrir] = useState<string | null>(null)

  const ativos = useMemo(() => dados.imoveis.filter((i) => i.ativo), [dados.imoveis])

  const contagem = useMemo(() => {
    const mapa: Record<string, number> = { todos: ativos.length }
    ativos.forEach((i) => {
      mapa[i.situacao] = (mapa[i.situacao] ?? 0) + 1
    })
    return mapa
  }, [ativos])

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return ativos
      .filter((i) => peneira === 'todos' || i.situacao === peneira)
      .filter((i) => !finalidade || i.finalidade === finalidade)
      .filter((i) => !tipo || i.tipo === tipo)
      .filter((i) =>
        !corretorFiltro
          ? true
          : corretorFiltro === '__sem'
            ? !i.corretorId
            : i.corretorId === corretorFiltro,
      )
      .filter(
        (i) =>
          !termo ||
          i.codigo.toLowerCase().includes(termo) ||
          i.titulo.toLowerCase().includes(termo) ||
          i.bairro.toLowerCase().includes(termo) ||
          i.cidade.toLowerCase().includes(termo) ||
          i.endereco.toLowerCase().includes(termo),
      )
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  }, [ativos, peneira, finalidade, tipo, corretorFiltro, busca])

  const noAr = contagem.disponivel ?? 0
  const imovelAberto = dados.imoveis.find((i) => i.id === aberto) ?? null

  const limpar = () => {
    definirPeneira('todos')
    definirBusca('')
    definirFinalidade('')
    definirTipo('')
    definirCorretor('')
  }

  const filtrando =
    peneira !== 'todos' || busca !== '' || finalidade !== '' || tipo !== '' || corretorFiltro !== ''

  return (
    <Tela
      titulo="Imóveis"
      linha={
        membro?.nivel === 'corretor'
          ? `Sua carteira: ${plural(ativos.length, 'imóvel', 'imóveis')}, ${noAr} no ar`
          : `${plural(ativos.length, 'imóvel na carteira', 'imóveis na carteira')} · ${noAr} no ar agora`
      }
      acoes={
        pode('editar-imovel') && (
          <button
            type="button"
            className="botao"
            onClick={() => {
              const novo = acoes.novoImovel({
                corretorId: membro?.nivel === 'corretor' ? membro.id : '',
              })
              abrir(novo.id)
            }}
          >
            <Icone nome="mais" tamanho={16} />
            Novo imóvel
          </button>
        )
      }
    >
      <div className="filtros">
        <label className="busca">
          <Icone nome="busca" tamanho={17} />
          <input
            value={busca}
            onChange={(e) => definirBusca(e.target.value)}
            placeholder="Código, título, bairro ou rua"
            aria-label="Buscar imóvel"
          />
        </label>

        <select
          className="filtro-select"
          value={finalidade}
          onChange={(e) => definirFinalidade(e.target.value)}
          aria-label="Finalidade"
        >
          <option value="">Venda e aluguel</option>
          <option value="venda">Só venda</option>
          <option value="aluguel">Só aluguel</option>
        </select>

        <select
          className="filtro-select"
          value={tipo}
          onChange={(e) => definirTipo(e.target.value)}
          aria-label="Tipo"
        >
          <option value="">Todos os tipos</option>
          <option value="casa">Casa</option>
          <option value="apartamento">Apartamento</option>
          <option value="terreno">Terreno</option>
          <option value="comercial">Comercial</option>
          <option value="rural">Rural</option>
        </select>

        {pode('ver-tudo') && (
          <select
            className="filtro-select"
            value={corretorFiltro}
            onChange={(e) => definirCorretor(e.target.value)}
            aria-label="Corretor responsável"
          >
            <option value="">Toda a equipe</option>
            {tudo.membros
              .filter((m) => m.nivel !== 'atendimento')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            <option value="__sem">Sem responsável</option>
          </select>
        )}
      </div>

      <div className="pilulas" style={{ marginBottom: 'var(--e-4)' }}>
        {PENEIRAS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`pilula${peneira === p.id ? ' ativa' : ''}`}
            onClick={() => definirPeneira(p.id)}
          >
            {p.nome}
            <b>{contagem[p.id] ?? 0}</b>
          </button>
        ))}
      </div>

      <section className="bloco">
        <div className="bloco-corpo justo">
          {lista.length === 0 ? (
            <Vazio
              icone="casa"
              titulo={filtrando ? 'Nenhum imóvel com esses filtros' : 'Carteira vazia'}
              linha={
                filtrando
                  ? 'Tente afrouxar a busca ou escolher outra situação.'
                  : 'Cadastre o primeiro imóvel para ele aparecer no site.'
              }
              acao={
                filtrando && (
                  <button type="button" className="botao contorno pequeno" onClick={limpar}>
                    Limpar os filtros
                  </button>
                )
              }
            />
          ) : (
            <ul className="linhas">
              <ListaQueRecolhe
                itens={lista}
                quantas={18}
                nome="imóveis"
                feminino={false}
                desenhar={(imovel) => (
                <li key={imovel.id}>
                  <button type="button" className="linha" onClick={() => abrir(imovel.id)}>
                    <Capa imovel={imovel} />

                    <span className="linha-corpo">
                      <span className="linha-titulo">
                        {imovel.destaque && (
                          <i
                            className="pista destaque-estrela"
                            data-dica="Em destaque na página inicial do site."
                          >
                            <Icone nome="estrela" tamanho={13} />
                          </i>
                        )}
                        {imovel.titulo}
                      </span>
                      <span className="linha-apoio">
                        <span>{imovel.codigo}</span>
                        <span>
                          <Icone nome={ICONE_TIPO[imovel.tipo]} tamanho={13} />
                          {imovel.bairro}, {imovel.cidade}
                        </span>
                        {imovel.quartos > 0 && (
                          <span>
                            <Icone nome="cama" tamanho={13} />
                            {imovel.quartos}
                          </span>
                        )}
                        {imovel.vagas > 0 && (
                          <span>
                            <Icone nome="carro" tamanho={13} />
                            {imovel.vagas}
                          </span>
                        )}
                        <span>
                          <Icone nome="regua" tamanho={13} />
                          {imovel.area} m²
                        </span>
                      </span>
                    </span>

                    <span className="linha-fim">
                      {imovel.situacao !== 'disponivel' && (
                        <span className={`etiqueta ${TOM_SITUACAO[imovel.situacao]}`}>
                          {NOME_SITUACAO[imovel.situacao]}
                        </span>
                      )}
                      <span className="linha-valor">
                        {reais(imovel.preco)}
                        <small>
                          {imovel.finalidade === 'aluguel'
                            ? 'por mês'
                            : plural(diasNoAr(imovel), 'dia no ar', 'dias no ar')}
                        </small>
                      </span>
                      <Corretor id={imovel.corretorId} membros={tudo.membros} />
                    </span>
                  </button>
                </li>
                )}
              />
            </ul>
          )}
        </div>
      </section>

      {lista.length > 0 && (
        <p className="nota">
          {plural(lista.length, 'imóvel listado', 'imóveis listados')}
          {filtrando && ' com os filtros de cima'}. Clique em qualquer linha para abrir a ficha.
        </p>
      )}

      <FichaImovel imovel={imovelAberto} aoFechar={() => abrir(null)} />
    </Tela>
  )
}

function Capa({ imovel }: { imovel: Imovel }) {
  // Na lista entra a versão pequena: 40 KB no lugar de 180 KB por linha.
  const fonte = imovel.fotos[0] ? pequena(imovel.fotos[0]) : reservaDe(imovel.id)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="linha-capa"
      src={fonte}
      alt=""
      loading="lazy"
      onError={(e) => {
        e.currentTarget.src = reservaDe(imovel.id)
      }}
    />
  )
}

function Corretor({
  id,
  membros,
}: {
  id: string
  membros: Array<{ id: string; nome: string; cor: string }>
}) {
  const membro = membros.find((m) => m.id === id)
  if (!membro) {
    return (
      <span className="bolha sem-dono" data-dica="Sem corretor responsável" data-lado="direita">
        ?
      </span>
    )
  }
  return (
    <span
      className="bolha"
      style={{ background: membro.cor }}
      data-dica={membro.nome}
      data-lado="direita"
    >
      {iniciais(membro.nome)}
    </span>
  )
}
