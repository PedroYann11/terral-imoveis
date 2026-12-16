'use client'

import { useMemo, useState } from 'react'
import Tela from '@/components/painel/Tela'
import FichaVisita from '@/components/painel/FichaVisita'
import BotaoWhatsapp from '@/components/painel/BotaoWhatsapp'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import ListaQueRecolhe from '@/components/base/ListaQueRecolhe'
import { usePainel } from '@/lib/dados/painel'
import {
  data as formatarData,
  dataPorExtenso,
  hojeISO,
  iniciais,
  plural,
  quando,
  somarDias,
} from '@/lib/formato'
import type { StatusVisita, Visita } from '@/lib/tipos'

type Peneira = 'proximas' | 'confirmar' | 'hoje' | 'passadas' | 'todas'

const NOME_STATUS: Record<StatusVisita, string> = {
  marcada: 'a confirmar',
  confirmada: 'confirmada',
  realizada: 'aconteceu',
  cancelada: 'cancelada',
  faltou: 'não veio',
}

const TOM_STATUS: Record<StatusVisita, string> = {
  marcada: 'alerta',
  confirmada: 'ok',
  realizada: '',
  cancelada: '',
  faltou: 'erro',
}

const CANAL: Record<Visita['canal'], string> = {
  site: 'pelo site',
  whatsapp: 'pelo WhatsApp',
  telefone: 'por telefone',
  balcao: 'no balcão',
}

export default function TelaVisitas() {
  const { dados, tudo, acoes, pode } = usePainel()
  const [peneira, definirPeneira] = useState<Peneira>('proximas')
  const [busca, definirBusca] = useState('')
  const [corretorFiltro, definirCorretor] = useState('')
  const [editando, definirEditando] = useState<Visita | null>(null)
  const [marcando, definirMarcando] = useState(false)

  const hoje = hojeISO()

  const contagem = useMemo(() => {
    const viva = (v: Visita) => v.status !== 'cancelada'
    return {
      hoje: dados.visitas.filter((v) => v.data === hoje && viva(v)).length,
      confirmar: dados.visitas.filter((v) => v.data >= hoje && v.status === 'marcada').length,
      proximas: dados.visitas.filter(
        (v) => v.data >= hoje && (v.status === 'marcada' || v.status === 'confirmada'),
      ).length,
      passadas: dados.visitas.filter((v) => v.data < hoje || v.status === 'realizada').length,
      todas: dados.visitas.length,
    }
  }, [dados.visitas, hoje])

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const nomeDe = (id: string) => dados.pessoas.find((p) => p.id === id)?.nome ?? ''
    const imovelDe = (id: string) => dados.imoveis.find((i) => i.id === id)

    return dados.visitas
      .filter((v) => {
        if (peneira === 'hoje') return v.data === hoje && v.status !== 'cancelada'
        if (peneira === 'confirmar') return v.data >= hoje && v.status === 'marcada'
        if (peneira === 'proximas')
          return v.data >= hoje && (v.status === 'marcada' || v.status === 'confirmada')
        if (peneira === 'passadas') return v.data < hoje || v.status === 'realizada'
        return true
      })
      .filter((v) => !corretorFiltro || v.corretorId === corretorFiltro)
      .filter((v) => {
        if (!termo) return true
        const imovel = imovelDe(v.imovelId)
        return (
          nomeDe(v.pessoaId).toLowerCase().includes(termo) ||
          (imovel?.titulo ?? '').toLowerCase().includes(termo) ||
          (imovel?.codigo ?? '').toLowerCase().includes(termo) ||
          (imovel?.bairro ?? '').toLowerCase().includes(termo)
        )
      })
      .sort((a, b) =>
        peneira === 'passadas'
          ? `${b.data}${b.hora}`.localeCompare(`${a.data}${a.hora}`)
          : `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`),
      )
  }, [dados.visitas, dados.pessoas, dados.imoveis, peneira, corretorFiltro, busca, hoje])

  /** Uma entrada por dia, com as visitas daquele dia logo abaixo. */
  const porDia = useMemo(() => {
    const mapa = new Map<string, Visita[]>()
    lista.forEach((v) => {
      const atual = mapa.get(v.data)
      if (atual) atual.push(v)
      else mapa.set(v.data, [v])
    })
    return [...mapa.entries()]
  }, [lista])

  const filtrando = busca !== '' || corretorFiltro !== ''

  return (
    <Tela
      titulo="Visitas"
      linha={
        contagem.hoje > 0
          ? `${plural(contagem.hoje, 'visita hoje', 'visitas hoje')} · ${contagem.confirmar} ainda sem confirmação`
          : `${plural(contagem.proximas, 'visita marcada', 'visitas marcadas')} daqui para a frente`
      }
      acoes={
        pode('gerir-visita') && (
          <button type="button" className="botao" onClick={() => definirMarcando(true)}>
            <Icone nome="mais" tamanho={16} />
            Marcar visita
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
            placeholder="Nome do cliente, código ou bairro"
            aria-label="Buscar visita"
          />
        </label>

        {pode('ver-tudo') && (
          <select
            className="filtro-select"
            value={corretorFiltro}
            onChange={(e) => definirCorretor(e.target.value)}
            aria-label="Corretor"
          >
            <option value="">Toda a equipe</option>
            {tudo.membros
              .filter((m) => m.nivel !== 'atendimento')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
          </select>
        )}
      </div>

      <div className="pilulas" style={{ marginBottom: 'var(--e-4)' }}>
        {(
          [
            ['proximas', 'Próximas'],
            ['hoje', 'Hoje'],
            ['confirmar', 'A confirmar'],
            ['passadas', 'Já passaram'],
            ['todas', 'Todas'],
          ] as Array<[Peneira, string]>
        ).map(([id, nome]) => (
          <button
            key={id}
            type="button"
            className={`pilula${peneira === id ? ' ativa' : ''}`}
            onClick={() => definirPeneira(id)}
          >
            {nome}
            <b>{contagem[id]}</b>
          </button>
        ))}
      </div>

      <section className="bloco">
        <div className="bloco-corpo justo">
          {porDia.length === 0 ? (
            <Vazio
              icone="agenda"
              titulo={filtrando ? 'Nada com esses filtros' : 'Agenda limpa'}
              linha={
                filtrando
                  ? 'Tente outro nome ou olhe a equipe inteira.'
                  : peneira === 'proximas'
                    ? 'Nenhuma visita marcada daqui para a frente.'
                    : 'Nenhuma visita nesta lista.'
              }
              acao={
                pode('gerir-visita') && (
                  <button
                    type="button"
                    className="botao contorno pequeno"
                    onClick={() => definirMarcando(true)}
                  >
                    Marcar a primeira
                  </button>
                )
              }
            />
          ) : (
            <ListaQueRecolhe
              itens={porDia}
              quantas={6}
              nome="dias"
              feminino={false}
              desenhar={([dia, visitas]) => (
                <div key={dia} className="dia-grupo">
                  <h3 className="dia-cabeca">
                    <span>{dataPorExtenso(dia)}</span>
                    <small>
                      {dia === hoje
                        ? 'hoje'
                        : dia === somarDias(hoje, 1)
                          ? 'amanhã'
                          : quando(dia)}
                      {' · '}
                      {plural(visitas.length, 'visita', 'visitas')}
                    </small>
                  </h3>
                  <ul className="linhas">
                    {visitas.map((v) => (
                      <li key={v.id}>
                        <LinhaVisita
                          visita={v}
                          aoAbrir={() => definirEditando(v)}
                          mudarStatus={acoes.mudarStatusVisita}
                          podeGerir={pode('gerir-visita')}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            />
          )}
        </div>
      </section>

      <p className="nota">
        Os horários vêm do expediente em <b>Aparência</b>. Dois clientes não caem na mesma hora com o
        mesmo corretor — a lista de horas e a gravação usam a mesma conta.
      </p>

      <FichaVisita
        visita={editando}
        aberta={Boolean(editando) || marcando}
        aoFechar={() => {
          definirEditando(null)
          definirMarcando(false)
        }}
      />
    </Tela>
  )
}

/* ------------------------------------------------------------------ *
 *  Uma linha da agenda
 * ------------------------------------------------------------------ */

function LinhaVisita({
  visita,
  aoAbrir,
  mudarStatus,
  podeGerir,
}: {
  visita: Visita
  aoAbrir: () => void
  mudarStatus: (id: string, status: StatusVisita) => void
  podeGerir: boolean
}) {
  const { dados, tudo } = usePainel()
  const imovel = dados.imoveis.find((i) => i.id === visita.imovelId)
  const pessoa = dados.pessoas.find((p) => p.id === visita.pessoaId)
  const corretor = tudo.membros.find((m) => m.id === visita.corretorId)
  const passou = visita.data < hojeISO()

  const campos = {
    imovel: imovel ? `${imovel.titulo} (${imovel.codigo})` : 'o imóvel',
    endereco: imovel ? `${imovel.endereco || imovel.bairro}, ${imovel.cidade}` : '',
    data: formatarData(visita.data),
    hora: visita.hora,
    corretor: corretor?.nome ?? 'nossa equipe',
  }

  return (
    <div className="linha">
      <span className="hora-caixa">
        <b>{visita.hora}</b>
        <small>{CANAL[visita.canal].split(' ').pop()}</small>
      </span>

      <button type="button" className="linha-corpo linha-alvo" onClick={aoAbrir}>
        <span className="linha-titulo">{pessoa?.nome ?? 'Pessoa fora da sua carteira'}</span>
        <span className="linha-apoio">
          <span>
            <Icone nome="casa" tamanho={13} />
            {imovel ? `${imovel.titulo}` : 'Imóvel fora da sua carteira'}
          </span>
          {imovel && <span>{imovel.codigo}</span>}
          {visita.observacao && (
            <i className="pista" data-dica={visita.observacao}>
              <Icone nome="info" tamanho={13} />
            </i>
          )}
        </span>
      </button>

      <span className="linha-fim">
        <span className={`etiqueta ${TOM_STATUS[visita.status]}`}>{NOME_STATUS[visita.status]}</span>

        {podeGerir && (
          <span className="acoes-linha">
            {visita.status === 'marcada' && (
              <>
                <BotaoWhatsapp pessoa={pessoa} mensagem="visita-confirmar" campos={campos} rotulo="Confirmar por zap" />
                <button
                  type="button"
                  className="botao contorno pequeno"
                  onClick={() => mudarStatus(visita.id, 'confirmada')}
                  data-dica="O cliente respondeu que vem."
                >
                  <Icone nome="certo" tamanho={14} />
                  Confirmada
                </button>
              </>
            )}

            {visita.status === 'confirmada' && !passou && (
              <BotaoWhatsapp pessoa={pessoa} mensagem="visita-lembrete" campos={campos} rotulo="Lembrar" />
            )}

            {(visita.status === 'confirmada' || visita.status === 'marcada') && passou && (
              <>
                <button
                  type="button"
                  className="botao contorno pequeno"
                  onClick={() => mudarStatus(visita.id, 'realizada')}
                >
                  Aconteceu
                </button>
                <button
                  type="button"
                  className="botao limpo pequeno"
                  onClick={() => mudarStatus(visita.id, 'faltou')}
                >
                  Não veio
                </button>
              </>
            )}

            {visita.status === 'realizada' && (
              <BotaoWhatsapp pessoa={pessoa} mensagem="visita-depois" campos={campos} rotulo="Perguntar o que achou" />
            )}

            {(visita.status === 'cancelada' || visita.status === 'faltou') && (
              <BotaoWhatsapp pessoa={pessoa} mensagem="visita-remarcar" campos={campos} rotulo="Remarcar" />
            )}

            {!passou && visita.status !== 'cancelada' && (
              <button
                type="button"
                className="botao limpo pequeno perigo-texto"
                onClick={() => mudarStatus(visita.id, 'cancelada')}
                data-dica="Cancelar a visita. Ela continua no histórico."
                aria-label="Cancelar visita"
              >
                <Icone nome="fechar" tamanho={14} />
              </button>
            )}
          </span>
        )}

        {corretor ? (
          <span
            className="bolha"
            style={{ background: corretor.cor }}
            data-dica={corretor.nome}
            data-lado="direita"
          >
            {iniciais(corretor.nome)}
          </span>
        ) : (
          <span className="bolha sem-dono" data-dica="Sem corretor definido" data-lado="direita">
            ?
          </span>
        )}
      </span>
    </div>
  )
}
