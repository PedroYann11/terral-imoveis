'use client'

import Link from 'next/link'
import { LinhaArea, Rosca, type Fatia } from '@/components/painel/Graficos'
import { dataCurta, hojeISO, reais, somarDias } from '@/lib/masks'
import { useLoja } from '@/lib/useLoja'

const CORES = ['var(--primaria)', 'var(--destaque)', 'var(--escura)', '#7ea79a', '#bfcdc4']

const NOME_TIPO: Record<string, string> = {
  casa: 'Casas',
  apartamento: 'Apartamentos',
  terreno: 'Terrenos',
  comercial: 'Comercial',
  rural: 'Rural',
}

export default function ResumoPainel() {
  const { imoveis, visitas } = useLoja()
  const hoje = hojeISO()

  const ativos = imoveis.filter((i) => i.ativo)
  const disponiveis = ativos.filter((i) => i.disponivel)
  const pendentes = visitas.filter((v) => v.status === 'pendente')
  const carteira = disponiveis
    .filter((i) => i.finalidade === 'venda')
    .reduce((soma, i) => soma + i.preco, 0)

  const proximas = visitas
    .filter((v) => v.data >= hoje && v.status !== 'cancelada')
    .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`))
    .slice(0, 5)

  const porTipo = Object.entries(
    ativos.reduce<Record<string, number>>((mapa, imovel) => {
      mapa[imovel.tipo] = (mapa[imovel.tipo] ?? 0) + 1
      return mapa
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map<Fatia>(([tipo, valor], indice) => ({
      rotulo: NOME_TIPO[tipo] ?? tipo,
      valor,
      cor: CORES[indice % CORES.length],
    }))

  /* seis semanas fechadas, terminando na semana atual */
  const semanas = Array.from({ length: 6 }, (_, i) => {
    const fim = somarDias(hoje, -7 * (5 - i))
    const inicio = somarDias(fim, -6)
    return {
      inicio,
      fim,
      rotulo: dataCurta(inicio).slice(0, 5),
      total: visitas.filter((v) => v.data >= inicio && v.data <= fim && v.status !== 'cancelada').length,
    }
  })

  const maisVistos = [...ativos].sort((a, b) => b.visualizacoes - a.visualizacoes).slice(0, 5)

  return (
    <>
      <div className="painel-cabeca">
        <div>
          <span className="olho">Semana de {dataCurta(somarDias(hoje, -6))}</span>
          <h1>Resumo</h1>
          <p>O que a carteira está fazendo agora e o que precisa de resposta hoje.</p>
        </div>
        <Link href="/admin/imoveis" className="botao">
          Cadastrar imóvel
        </Link>
      </div>

      <div className="grade-kpi">
        <div className="kpi destaque">
          <span>Carteira à venda</span>
          <b>{reais(carteira)}</b>
          <small>
            {disponiveis.filter((i) => i.finalidade === 'venda').length} imóveis anunciados
          </small>
        </div>
        <div className="kpi">
          <span>Disponíveis</span>
          <b>{disponiveis.length}</b>
          <small>{ativos.length - disponiveis.length} reservados</small>
        </div>
        <div className="kpi">
          <span>Visitas a confirmar</span>
          <b>{pendentes.length}</b>
          <small>
            {pendentes.length ? 'Aguardando a equipe' : 'Nenhuma pendência'}
          </small>
        </div>
        <div className="kpi">
          <span>Visitas na semana</span>
          <b>{semanas[semanas.length - 1]?.total ?? 0}</b>
          <small>
            {(() => {
              const atual = semanas[5]?.total ?? 0
              const anterior = semanas[4]?.total ?? 0
              const diferenca = atual - anterior
              if (!diferenca) return 'Igual à semana passada'
              return `${diferenca > 0 ? '+' : ''}${diferenca} contra a semana passada`
            })()}
          </small>
        </div>
      </div>

      <div className="painel-grade">
        <div className="bloco">
          <h2>Visitas por semana</h2>
          <p>Marcações confirmadas ou concluídas, sem contar canceladas.</p>
          <LinhaArea pontos={semanas.map((s) => s.total)} rotulos={semanas.map((s) => s.rotulo)} />
        </div>

        <div className="bloco">
          <h2>Carteira por tipo</h2>
          <p>Inclui reservados e arquivados do mês.</p>
          <Rosca fatias={porTipo} />
        </div>
      </div>

      <div className="painel-grade">
        <div className="bloco">
          <h2>Mais procurados</h2>
          <p>Ordem das visualizações no site.</p>
          <div className="rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Imóvel</th>
                  <th>Visitas</th>
                  <th>Visualizações</th>
                </tr>
              </thead>
              <tbody>
                {maisVistos.map((imovel) => (
                  <tr key={imovel.id}>
                    <td className="mono">{imovel.codigo}</td>
                    <td>
                      <Link href={`/imoveis/${imovel.id}`}>{imovel.titulo}</Link>
                    </td>
                    <td className="mono">
                      {visitas.filter((v) => v.imovelId === imovel.id && v.status !== 'cancelada').length}
                    </td>
                    <td className="mono">{imovel.visualizacoes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bloco">
          <h2>Próximas visitas</h2>
          <p>Da mais próxima para a mais distante.</p>
          {proximas.length === 0 ? (
            <div className="vazio">
              <strong>Agenda livre</strong>
              <p>Nenhuma visita marcada daqui para a frente.</p>
            </div>
          ) : (
            <div className="rolagem">
              <table className="tabela">
                <tbody>
                  {proximas.map((visita) => {
                    const imovel = imoveis.find((i) => i.id === visita.imovelId)
                    return (
                      <tr key={visita.id}>
                        <td className="mono">
                          {dataCurta(visita.data).slice(0, 5)} · {visita.hora}
                        </td>
                        <td>
                          <strong>{visita.nome}</strong>
                          <br />
                          <span className="mono" style={{ color: 'var(--texto-suave)' }}>
                            {imovel?.codigo ?? '—'}
                          </span>
                        </td>
                        <td>
                          <span className={`etiqueta ${visita.status}`}>{visita.status}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
