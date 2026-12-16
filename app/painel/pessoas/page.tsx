'use client'

import { useMemo, useState } from 'react'
import Tela from '@/components/painel/Tela'
import FichaPessoa from '@/components/painel/FichaPessoa'
import Icone from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import ListaQueRecolhe from '@/components/base/ListaQueRecolhe'
import { usePainel } from '@/lib/dados/painel'
import { iniciais, plural, quando, telefone as formatarTelefone } from '@/lib/formato'
import type { PapelPessoa, Pessoa } from '@/lib/tipos'

type Peneira = 'todas' | PapelPessoa | 'sem-dono'

const NOME_PAPEL: Record<PapelPessoa, string> = {
  interessado: 'interessado',
  proprietario: 'proprietário',
  inquilino: 'inquilino',
}

const NOME_ORIGEM: Record<Pessoa['origem'], string> = {
  site: 'veio pelo site',
  whatsapp: 'chegou pelo WhatsApp',
  indicacao: 'indicação',
  placa: 'viu a placa',
  balcao: 'entrou na loja',
  portal: 'portal de anúncios',
}

export default function TelaPessoas() {
  const { dados, tudo, acoes, pode, membro } = usePainel()
  const [peneira, definirPeneira] = useState<Peneira>('todas')
  const [busca, definirBusca] = useState('')
  const [corretorFiltro, definirCorretor] = useState('')
  const [aberta, abrir] = useState<string | null>(null)

  const ativas = useMemo(() => dados.pessoas.filter((p) => p.ativo), [dados.pessoas])

  const contagem = useMemo(() => {
    const mapa: Record<string, number> = {
      todas: ativas.length,
      interessado: 0,
      proprietario: 0,
      inquilino: 0,
      'sem-dono': 0,
    }
    ativas.forEach((p) => {
      p.papeis.forEach((papel) => {
        mapa[papel] = (mapa[papel] ?? 0) + 1
      })
      if (!p.corretorId && p.papeis.includes('interessado')) mapa['sem-dono'] += 1
    })
    return mapa
  }, [ativas])

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return ativas
      .filter((p) =>
        peneira === 'todas'
          ? true
          : peneira === 'sem-dono'
            ? !p.corretorId && p.papeis.includes('interessado')
            : p.papeis.includes(peneira),
      )
      .filter((p) =>
        !corretorFiltro ? true : corretorFiltro === '__sem' ? !p.corretorId : p.corretorId === corretorFiltro,
      )
      .filter(
        (p) =>
          !termo ||
          p.nome.toLowerCase().includes(termo) ||
          p.telefone.replace(/\D/g, '').includes(termo.replace(/\D/g, '')) ||
          p.email.toLowerCase().includes(termo) ||
          p.cidade.toLowerCase().includes(termo),
      )
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  }, [ativas, peneira, corretorFiltro, busca])

  const pessoaAberta = dados.pessoas.find((p) => p.id === aberta) ?? null
  const filtrando = peneira !== 'todas' || busca !== '' || corretorFiltro !== ''
  const semDono = contagem['sem-dono']

  return (
    <Tela
      titulo="Pessoas"
      linha={
        semDono > 0 ? (
          <>
            {plural(ativas.length, 'cadastro', 'cadastros')} ·{' '}
            <button
              type="button"
              className="linha-aviso"
              onClick={() => definirPeneira('sem-dono')}
            >
              {plural(semDono, 'interessado sem corretor', 'interessados sem corretor')}
            </button>
          </>
        ) : (
          `${plural(ativas.length, 'cadastro', 'cadastros')} · ${contagem.interessado} procurando imóvel`
        )
      }
      acoes={
        <button
          type="button"
          className="botao"
          onClick={() => {
            const nova = acoes.novaPessoa({
              corretorId: membro?.nivel === 'corretor' ? membro.id : '',
            })
            abrir(nova.id)
          }}
        >
          <Icone nome="mais" tamanho={16} />
          Nova pessoa
        </button>
      }
    >
      <div className="filtros">
        <label className="busca">
          <Icone nome="busca" tamanho={17} />
          <input
            value={busca}
            onChange={(e) => definirBusca(e.target.value)}
            placeholder="Nome, telefone, e-mail ou cidade"
            aria-label="Buscar pessoa"
          />
        </label>

        {pode('ver-tudo') && (
          <select
            className="filtro-select"
            value={corretorFiltro}
            onChange={(e) => definirCorretor(e.target.value)}
            aria-label="Quem atende"
          >
            <option value="">Toda a equipe</option>
            {tudo.membros
              .filter((m) => m.nivel !== 'atendimento')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            <option value="__sem">Ninguém assumiu</option>
          </select>
        )}
      </div>

      <div className="pilulas" style={{ marginBottom: 'var(--e-4)' }}>
        {(
          [
            ['todas', 'Todas'],
            ['interessado', 'Interessados'],
            ['proprietario', 'Proprietários'],
            ['inquilino', 'Inquilinos'],
            ['sem-dono', 'Sem corretor'],
          ] as Array<[Peneira, string]>
        ).map(([id, nome]) => (
          <button
            key={id}
            type="button"
            className={`pilula${peneira === id ? ' ativa' : ''}${id === 'sem-dono' && semDono > 0 ? ' urgente' : ''}`}
            onClick={() => definirPeneira(id)}
          >
            {nome}
            <b>{contagem[id] ?? 0}</b>
          </button>
        ))}
      </div>

      <section className="bloco">
        <div className="bloco-corpo justo">
          {lista.length === 0 ? (
            <Vazio
              icone="pessoas"
              titulo={filtrando ? 'Ninguém com esses filtros' : 'Nenhum cadastro ainda'}
              linha={
                filtrando
                  ? 'Tente outro nome ou olhe a lista inteira.'
                  : 'Cadastre quem ligar ou entrar na loja — é daqui que sai o funil.'
              }
            />
          ) : (
            <ul className="linhas">
              <ListaQueRecolhe
                itens={lista}
                quantas={20}
                nome="pessoas"
                feminino
                desenhar={(p) => (
                  <li key={p.id}>
                    <button type="button" className="linha" onClick={() => abrir(p.id)}>
                      <Bolha pessoa={p} />

                      <span className="linha-corpo">
                        <span className="linha-titulo">{p.nome || 'Sem nome'}</span>
                        <span className="linha-apoio">
                          {p.telefone && (
                            <span>
                              <Icone nome="whatsapp" tamanho={13} />
                              {formatarTelefone(p.telefone)}
                            </span>
                          )}
                          <span>{p.cidade}</span>
                          <span>{NOME_ORIGEM[p.origem]}</span>
                          <span>entrou {quando(p.criadoEm)}</span>
                        </span>
                      </span>

                      <span className="linha-fim">
                        <span className="papeis">
                          {p.papeis.map((papel) => (
                            <span
                              key={papel}
                              className={`etiqueta ${papel === 'proprietario' ? 'info' : papel === 'inquilino' ? 'ok' : ''}`}
                            >
                              {NOME_PAPEL[papel]}
                            </span>
                          ))}
                        </span>
                        <Corretor id={p.corretorId} membros={tudo.membros} />
                      </span>
                    </button>
                  </li>
                )}
              />
            </ul>
          )}
        </div>
      </section>

      <p className="nota">
        A mesma pessoa pode ser proprietária de um imóvel e inquilina de outro — por isso os papéis
        são caixas que se marcam, e não uma escolha só.
      </p>

      <FichaPessoa pessoa={pessoaAberta} aoFechar={() => abrir(null)} />
    </Tela>
  )
}

function Bolha({ pessoa }: { pessoa: Pessoa }) {
  const principal = pessoa.papeis.includes('proprietario')
    ? 'dono'
    : pessoa.papeis.includes('inquilino')
      ? 'inquilino'
      : 'interessado'
  return (
    <span className={`bolha grande papel-${principal}`} aria-hidden>
      {iniciais(pessoa.nome || '?')}
    </span>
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
      <span className="bolha sem-dono" data-dica="Ninguém assumiu" data-lado="direita">
        ?
      </span>
    )
  }
  return (
    <span
      className="bolha"
      style={{ background: membro.cor }}
      data-dica={`Atende: ${membro.nome}`}
      data-lado="direita"
    >
      {iniciais(membro.nome)}
    </span>
  )
}
