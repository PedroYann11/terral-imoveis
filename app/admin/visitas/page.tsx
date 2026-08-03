'use client'

import { useState } from 'react'
import Link from 'next/link'
import { avisar } from '@/components/Aviso'
import { DIAS_SEMANA, dataCurta, diaDaSemana, hojeISO } from '@/lib/masks'
import { mudarStatusVisita } from '@/lib/store'
import { useLoja } from '@/lib/useLoja'
import type { StatusVisita } from '@/lib/tipos'

const FILTROS: { valor: StatusVisita | 'todas'; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'pendente', rotulo: 'A confirmar' },
  { valor: 'confirmada', rotulo: 'Confirmadas' },
  { valor: 'concluida', rotulo: 'Concluídas' },
  { valor: 'cancelada', rotulo: 'Canceladas' },
]

export default function PainelVisitas() {
  const { visitas, imoveis } = useLoja()
  const [filtro, setFiltro] = useState<StatusVisita | 'todas'>('todas')
  const hoje = hojeISO()

  const lista = visitas
    .filter((v) => filtro === 'todas' || v.status === filtro)
    .sort((a, b) => `${b.data}${b.hora}`.localeCompare(`${a.data}${a.hora}`))

  const porDia = lista.reduce<Record<string, typeof lista>>((mapa, visita) => {
    mapa[visita.data] = [...(mapa[visita.data] ?? []), visita]
    return mapa
  }, {})

  const mudar = (id: string, status: StatusVisita, nome: string) => {
    mudarStatusVisita(id, status)
    avisar(`Visita de ${nome} agora está ${status}.`)
  }

  return (
    <>
      <div className="painel-cabeca">
        <div>
          <span className="olho">
            {visitas.filter((v) => v.status === 'pendente').length} esperando confirmação
          </span>
          <h1>Visitas</h1>
          <p>Tudo que chegou pelo site, do mais recente para o mais antigo.</p>
        </div>
      </div>

      <div className="filtros">
        {FILTROS.map((opcao) => (
          <button
            key={opcao.valor}
            className="pilula"
            aria-pressed={filtro === opcao.valor}
            onClick={() => setFiltro(opcao.valor)}
          >
            {opcao.rotulo}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="vazio">
          <strong>Nenhuma visita aqui</strong>
          <p>Quando alguém marcar pelo site, a solicitação cai nesta tela.</p>
        </div>
      ) : (
        Object.entries(porDia).map(([data, doDia]) => (
          <div className="bloco" key={data} style={{ marginBottom: 14 }}>
            <h2>
              {DIAS_SEMANA[diaDaSemana(data)]}, {dataCurta(data)}
              {data === hoje && (
                <span className="etiqueta confirmada" style={{ marginLeft: 10 }}>
                  hoje
                </span>
              )}
            </h2>
            <div className="rolagem">
              <table className="tabela">
                <thead>
                  <tr>
                    <th>Hora</th>
                    <th>Quem</th>
                    <th>Imóvel</th>
                    <th>Situação</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {doDia.map((visita) => {
                    const imovel = imoveis.find((i) => i.id === visita.imovelId)
                    return (
                      <tr key={visita.id}>
                        <td className="mono">{visita.hora}</td>
                        <td>
                          <strong>{visita.nome}</strong>
                          <br />
                          <span className="mono" style={{ color: 'var(--texto-suave)' }}>
                            {visita.telefone}
                          </span>
                          {visita.mensagem && (
                            <p style={{ fontSize: 13, color: 'var(--texto-suave)', marginTop: 6 }}>
                              “{visita.mensagem}”
                            </p>
                          )}
                        </td>
                        <td>
                          {imovel ? (
                            <Link href={`/imoveis/${imovel.id}`}>
                              <span className="mono">{imovel.codigo}</span>
                              <br />
                              {imovel.bairro}
                            </Link>
                          ) : (
                            <span className="mono">removido</span>
                          )}
                        </td>
                        <td>
                          <span className={`etiqueta ${visita.status}`}>{visita.status}</span>
                        </td>
                        <td>
                          <div className="linha-acoes">
                            {visita.status === 'pendente' && (
                              <button
                                className="botao pequeno"
                                onClick={() => mudar(visita.id, 'confirmada', visita.nome)}
                              >
                                Confirmar
                              </button>
                            )}
                            {visita.status === 'confirmada' && (
                              <button
                                className="botao pequeno contorno"
                                onClick={() => mudar(visita.id, 'concluida', visita.nome)}
                              >
                                Marcar como feita
                              </button>
                            )}
                            {visita.status !== 'cancelada' && visita.status !== 'concluida' && (
                              <button
                                className="botao pequeno contorno"
                                onClick={() => mudar(visita.id, 'cancelada', visita.nome)}
                              >
                                Cancelar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </>
  )
}
