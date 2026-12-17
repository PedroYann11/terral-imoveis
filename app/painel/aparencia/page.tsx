'use client'

import { useEffect, useMemo, useState } from 'react'
import Tela from '@/components/painel/Tela'
import AbasTela, { useAba } from '@/components/base/AbasTela'
import Icone from '@/components/base/Icone'
import { usePainel } from '@/lib/dados/painel'
import { MENSAGENS, NOME_GRUPO, montarMensagem } from '@/lib/mensagens'
import type { GrupoMensagem } from '@/lib/mensagens'
import { reais } from '@/lib/formato'
import { DIA_REPASSE_PADRAO } from '@/lib/caixa'
import type { Aparencia, Depoimento } from '@/lib/tipos'

type AbaAparencia = 'marca' | 'site' | 'contato' | 'horarios' | 'depoimentos' | 'taxas' | 'textos'

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

const EXEMPLO_CAMPOS: Record<string, string> = {
  nome: 'Marina',
  imovel: 'Casa de esquina na Lagoa Seca (TER-104)',
  data: '18/12/2026',
  hora: '15:00',
  corretor: 'Nivaldo',
  corretora: 'Terral Imóveis',
  endereco: 'Rua Padre Cícero, 820 — Lagoa Seca, Juazeiro do Norte',
  valor: 'R$ 840.000',
  competencia: 'dezembro de 2026',
  vencimento: '10/12/2026',
  indice: 'IGP-M',
  dias: '74',
}

export default function TelaAparencia() {
  const { dados, acoes } = usePainel()
  const { aba, definir: trocarAba } = useAba<AbaAparencia>('marca')
  const [r, definir] = useState<Aparencia>(dados.aparencia)

  // Se o armazém recarregar (voltar aos exemplos, por exemplo), o
  // rascunho acompanha em vez de ficar mostrando o que já não existe.
  useEffect(() => {
    definir(dados.aparencia)
  }, [dados.aparencia])

  const mudou = JSON.stringify(r) !== JSON.stringify(dados.aparencia)

  const campo = <C extends keyof Aparencia>(chave: C, valor: Aparencia[C]) =>
    definir({ ...r, [chave]: valor })

  return (
    <Tela
      className="estreita"
      titulo="Aparência"
      linha="O que você muda aqui aparece no site, sem pedir nada à Livo."
      acoes={
        <>
          {mudou && (
            <button
              type="button"
              className="botao limpo"
              onClick={() => definir(dados.aparencia)}
            >
              Descartar
            </button>
          )}
          <button
            type="button"
            className="botao"
            onClick={() => acoes.salvarAparencia(r)}
            disabled={!mudou}
          >
            {mudou ? 'Salvar e publicar' : 'Tudo publicado'}
          </button>
        </>
      }
    >
      <AbasTela
        abas={[
          { id: 'marca', nome: 'Marca', icone: 'pincel' },
          { id: 'site', nome: 'Capa do site', icone: 'painel' },
          { id: 'contato', nome: 'Contato', icone: 'telefone' },
          { id: 'horarios', nome: 'Horários', icone: 'relogio' },
          { id: 'depoimentos', nome: 'Depoimentos', icone: 'estrela', conta: r.depoimentos.length },
          { id: 'taxas', nome: 'Taxas', icone: 'dinheiro' },
          { id: 'textos', nome: 'WhatsApp', icone: 'whatsapp' },
        ]}
        atual={aba}
        aoTrocar={trocarAba}
      />

      {aba === 'marca' && <Marca r={r} campo={campo} />}
      {aba === 'site' && <Site r={r} campo={campo} />}
      {aba === 'contato' && <Contato r={r} campo={campo} />}
      {aba === 'horarios' && <Horarios r={r} campo={campo} />}
      {aba === 'depoimentos' && <Depoimentos r={r} campo={campo} />}
      {aba === 'taxas' && <Taxas r={r} campo={campo} />}
      {aba === 'textos' && <Textos r={r} campo={campo} />}

      {mudou && (
        <p className="nota alerta-nota">
          <Icone nome="alerta" tamanho={13} />
          Há mudanças não publicadas. Elas só vão para o site quando você salvar.
        </p>
      )}
    </Tela>
  )
}

type Props = {
  r: Aparencia
  campo: <C extends keyof Aparencia>(chave: C, valor: Aparencia[C]) => void
}

/* ------------------------------------------------------------------ *
 *  Marca e cores
 * ------------------------------------------------------------------ */

function Marca({ r, campo }: Props) {
  return (
    <section className="bloco">
      <div className="bloco-corpo">
        <div className="grade-campos">
          <label className="campo">
            <span>Nome que aparece no site</span>
            <input value={r.nomeFantasia} onChange={(e) => campo('nomeFantasia', e.target.value)} />
          </label>

          <label className="campo">
            <span>CRECI da corretora</span>
            <input value={r.creci} onChange={(e) => campo('creci', e.target.value)} />
          </label>

          <div className="separador largo">
            <span>Cores</span>
          </div>

          <Cor
            rotulo="Cor da marca"
            explica="O azul do topo, dos botões escuros e dos gráficos."
            valor={r.cores.marca}
            aoMudar={(v) => campo('cores', { ...r.cores, marca: v })}
          />
          <Cor
            rotulo="Cor de destaque"
            explica="O botão principal, o preço e o que precisa puxar o olho."
            valor={r.cores.destaque}
            aoMudar={(v) => campo('cores', { ...r.cores, destaque: v })}
          />

          <div
            className="previa largo"
            style={
              {
                '--previa-marca': r.cores.marca,
                '--previa-destaque': r.cores.destaque,
              } as React.CSSProperties
            }
          >
            <header>
              <span className="previa-logo">
                <Icone nome="casa" tamanho={16} />
              </span>
              <b>{r.nomeFantasia || 'Nome da corretora'}</b>
              <small>{r.creci}</small>
            </header>
            <div className="previa-corpo">
              <p className="previa-preco">{reais(465000)}</p>
              <div className="previa-botoes">
                <span className="previa-botao destaque">Agendar visita</span>
                <span className="previa-botao marca">Ver no mapa</span>
              </div>
            </div>
          </div>

          <p className="nota largo">
            A prévia é só a ideia. O painel continua com as cores da Livo de propósito: o contraste
            dele já foi testado, e cor escolhida no susto costuma deixar texto ilegível.
          </p>
        </div>
      </div>
    </section>
  )
}

function Cor({
  rotulo,
  explica,
  valor,
  aoMudar,
}: {
  rotulo: string
  explica: string
  valor: string
  aoMudar: (valor: string) => void
}) {
  return (
    <div className="campo">
      <span>
        {rotulo}
        <i className="pista" data-dica={explica}>
          <Icone nome="info" tamanho={12} />
        </i>
      </span>
      <div className="escolher-cor">
        <input
          type="color"
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          aria-label={rotulo}
        />
        <input
          value={valor.toUpperCase()}
          onChange={(e) => aoMudar(e.target.value)}
          spellCheck={false}
        />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 *  Página inicial
 * ------------------------------------------------------------------ */

function Site({ r, campo }: Props) {
  return (
    <section className="bloco">
      <div className="bloco-corpo">
        <div className="grade-campos">
          <label className="campo largo">
            <span>Título grande da capa</span>
            <input
              value={r.heroiTitulo}
              onChange={(e) => campo('heroiTitulo', e.target.value)}
              placeholder="Encontre a sua casa no Cariri"
            />
          </label>

          <label className="campo largo">
            <span>Linha de baixo</span>
            <input
              value={r.heroiLinha}
              onChange={(e) => campo('heroiLinha', e.target.value)}
              placeholder="Venda e aluguel em Juazeiro, Crato e Barbalha"
            />
          </label>

          <label className="campo largo">
            <span>Sobre a corretora</span>
            <textarea
              rows={5}
              value={r.sobre}
              onChange={(e) => campo('sobre', e.target.value)}
              placeholder="Quem é a corretora, há quanto tempo, o que faz diferente."
            />
          </label>

          <p className="nota largo">
            Os imóveis em destaque na capa são escolhidos na tela de <b>Imóveis</b>, na estrelinha
            de cada ficha. Aqui ficam só as palavras.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 *  Contato
 * ------------------------------------------------------------------ */

function Contato({ r, campo }: Props) {
  return (
    <section className="bloco">
      <div className="bloco-corpo">
        <div className="grade-campos">
          <label className="campo">
            <span>WhatsApp principal</span>
            <input value={r.whatsapp} onChange={(e) => campo('whatsapp', e.target.value)} />
          </label>

          <label className="campo">
            <span>Segundo WhatsApp</span>
            <input
              value={r.whatsapp2}
              onChange={(e) => campo('whatsapp2', e.target.value)}
              placeholder="opcional"
            />
          </label>

          <label className="campo">
            <span>Telefone fixo</span>
            <input value={r.telefone} onChange={(e) => campo('telefone', e.target.value)} />
          </label>

          <label className="campo">
            <span>E-mail</span>
            <input value={r.email} onChange={(e) => campo('email', e.target.value)} />
          </label>

          <label className="campo largo">
            <span>Endereço da loja</span>
            <input value={r.endereco} onChange={(e) => campo('endereco', e.target.value)} />
          </label>

          <div className="separador largo">
            <span>Redes</span>
          </div>

          <label className="campo">
            <span>Instagram</span>
            <div className="moeda">
              <i aria-hidden>@</i>
              <input
                value={r.instagram}
                onChange={(e) => campo('instagram', e.target.value.replace(/^@/, ''))}
              />
            </div>
          </label>

          <label className="campo">
            <span>Facebook</span>
            <input value={r.facebook} onChange={(e) => campo('facebook', e.target.value)} />
          </label>

          <p className="nota largo">
            Dois números no WhatsApp viram dois botões — um por número — em todo lugar que tem
            mensagem pronta. É o que evita mandar para o telefone errado.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 *  Horários
 * ------------------------------------------------------------------ */

function Horarios({ r, campo }: Props) {
  const mudarDia = (dia: number, mudanca: Partial<(typeof r.horarios)[number]>) =>
    campo(
      'horarios',
      r.horarios.map((h) => (h.dia === dia ? { ...h, ...mudanca } : h)),
    )

  return (
    <>
      <section className="bloco">
        <div className="bloco-corpo">
          <ul className="horarios">
            {r.horarios
              .slice()
              .sort((a, b) => a.dia - b.dia)
              .map((h) => (
                <li key={h.dia} className={h.aberto ? '' : 'fechado'}>
                  <label className="chave">
                    <input
                      type="checkbox"
                      checked={h.aberto}
                      onChange={(e) => mudarDia(h.dia, { aberto: e.target.checked })}
                    />
                    <span />
                  </label>
                  <b>{DIAS[h.dia]}</b>
                  {h.aberto ? (
                    <span className="horario-horas">
                      <input
                        type="time"
                        value={h.inicio}
                        onChange={(e) => mudarDia(h.dia, { inicio: e.target.value })}
                      />
                      <i>às</i>
                      <input
                        type="time"
                        value={h.fim}
                        onChange={(e) => mudarDia(h.dia, { fim: e.target.value })}
                      />
                    </span>
                  ) : (
                    <span className="horario-horas"><i>fechado</i></span>
                  )}
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className="bloco">
        <div className="bloco-corpo">
          <div className="grade-campos">
            <label className="campo">
              <span>Tempo de cada visita</span>
              <div className="moeda sufixo">
                <input
                  type="number"
                  value={r.intervaloVisita}
                  onChange={(e) => campo('intervaloVisita', Number(e.target.value))}
                  step={15}
                  min={15}
                />
                <i aria-hidden>minutos</i>
              </div>
            </label>

            <p className="nota largo">
              Estes horários não são enfeite: são eles que desenham os botões de hora quando
              alguém marca uma visita. Fechar o sábado aqui tira o sábado de lá.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------ *
 *  Depoimentos
 * ------------------------------------------------------------------ */

function Depoimentos({ r, campo }: Props) {
  const mudar = (id: string, mudanca: Partial<Depoimento>) =>
    campo(
      'depoimentos',
      r.depoimentos.map((d) => (d.id === id ? { ...d, ...mudanca } : d)),
    )

  const adicionar = () =>
    campo('depoimentos', [
      ...r.depoimentos,
      {
        id: `dp-${Date.now().toString(36)}`,
        nome: '',
        cidade: '',
        texto: '',
        publicado: false,
      },
    ])

  return (
    <section className="bloco">
      <div className="bloco-corpo">
        <ul className="depoimentos">
          {r.depoimentos.map((d) => (
            <li key={d.id} className={d.publicado ? '' : 'rascunho'}>
              <div className="grade-campos">
                <label className="campo">
                  <span>Nome</span>
                  <input value={d.nome} onChange={(e) => mudar(d.id, { nome: e.target.value })} />
                </label>
                <label className="campo">
                  <span>Cidade</span>
                  <input
                    value={d.cidade}
                    onChange={(e) => mudar(d.id, { cidade: e.target.value })}
                  />
                </label>
                <label className="campo largo">
                  <span>O que a pessoa disse</span>
                  <textarea
                    rows={2}
                    value={d.texto}
                    onChange={(e) => mudar(d.id, { texto: e.target.value })}
                  />
                </label>
              </div>
              <div className="botoes-linha">
                <label className="chave-rotulada">
                  <span className="chave">
                    <input
                      type="checkbox"
                      checked={d.publicado}
                      onChange={(e) => mudar(d.id, { publicado: e.target.checked })}
                    />
                    <span />
                  </span>
                  {d.publicado ? 'No site' : 'Fora do site'}
                </label>
                <button
                  type="button"
                  className="botao limpo pequeno perigo-texto"
                  onClick={() =>
                    campo(
                      'depoimentos',
                      r.depoimentos.filter((x) => x.id !== d.id),
                    )
                  }
                >
                  <Icone nome="lixeira" tamanho={14} />
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>

        <button type="button" className="botao contorno" onClick={adicionar}>
          <Icone nome="mais" tamanho={15} />
          Novo depoimento
        </button>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 *  Taxas padrão
 * ------------------------------------------------------------------ */

function Taxas({ r, campo }: Props) {
  const exemplo = 400000
  const total = Math.round((exemplo * r.comissaoVendaPadrao) / 100)
  const doCorretor = Math.round((total * r.divisaoCorretorPadrao) / 100)

  return (
    <section className="bloco">
      <div className="bloco-corpo">
        <div className="grade-campos">
          <label className="campo">
            <span>Comissão de venda</span>
            <div className="moeda sufixo">
              <input
                type="number"
                value={r.comissaoVendaPadrao}
                onChange={(e) => campo('comissaoVendaPadrao', Number(e.target.value))}
                step={0.5}
              />
              <i aria-hidden>% da venda</i>
            </div>
          </label>

          <label className="campo">
            <span>Parte do corretor</span>
            <div className="moeda sufixo">
              <input
                type="number"
                value={r.divisaoCorretorPadrao}
                onChange={(e) => campo('divisaoCorretorPadrao', Number(e.target.value))}
                step={5}
              />
              <i aria-hidden>% da comissão</i>
            </div>
          </label>

          <label className="campo">
            <span>Taxa de administração de aluguel</span>
            <div className="moeda sufixo">
              <input
                type="number"
                value={r.taxaAdministracaoPadrao}
                onChange={(e) => campo('taxaAdministracaoPadrao', Number(e.target.value))}
                step={0.5}
              />
              <i aria-hidden>% do aluguel</i>
            </div>
          </label>

          {/* O dia em que a corretora devolve o aluguel ao dono do imóvel.
              É o que decide quando o repasse aparece em "A vencer" — sem
              ele, o dinheiro do proprietário fica parado sem aviso. */}
          <label className="campo">
            <span>Dia do repasse ao proprietário</span>
            <div className="moeda sufixo">
              <input
                type="number"
                value={r.diaRepasse ?? DIA_REPASSE_PADRAO}
                onChange={(e) =>
                  campo('diaRepasse', Math.min(28, Math.max(1, Number(e.target.value))))
                }
                min={1}
                max={28}
                step={1}
              />
              <i aria-hidden>de cada mês</i>
            </div>
          </label>

          <div className="conta largo">
            <div>
              <small>Numa venda de {reais(exemplo)}</small>
              <b>{reais(total)}</b>
            </div>
            <span aria-hidden>=</span>
            <div>
              <small>casa</small>
              <b>{reais(total - doCorretor)}</b>
            </div>
            <span aria-hidden>+</span>
            <div>
              <small>corretor</small>
              <b>{reais(doCorretor)}</b>
            </div>
          </div>

          <p className="nota largo">
            Isto é só o que já vem preenchido quando você abre um negócio ou um contrato novo. Cada
            negócio pode ter a sua própria divisão — mudar aqui não mexe no que já está fechado.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 *  Textos do WhatsApp
 * ------------------------------------------------------------------ */

function Textos({ r, campo }: Props) {
  const grupos = useMemo(() => {
    const mapa = new Map<GrupoMensagem, typeof MENSAGENS>()
    MENSAGENS.forEach((m) => {
      const atual = mapa.get(m.grupo)
      if (atual) atual.push(m)
      else mapa.set(m.grupo, [m])
    })
    return [...mapa.entries()]
  }, [])

  const mudar = (id: string, texto: string) =>
    campo('mensagens', { ...r.mensagens, [id]: texto })

  const restaurar = (id: string) => {
    const copia = { ...r.mensagens }
    delete copia[id]
    campo('mensagens', copia)
  }

  return (
    <>
      <p className="nota">
        O sistema <b>nunca manda</b> mensagem sozinho: ele abre o WhatsApp com o texto já digitado e
        você decide enviar. O que estiver entre chaves é trocado pelo valor de verdade.
      </p>

      {grupos.map(([grupo, lista]) => (
        <section className="bloco" key={grupo}>
          <header className="bloco-topo">
            <h2>{NOME_GRUPO[grupo]}</h2>
          </header>
          <div className="bloco-corpo">
            <ul className="textos">
              {lista.map((m) => {
                const atual = r.mensagens[m.id] ?? m.texto
                const mexido = atual !== m.texto
                return (
                  <li key={m.id}>
                    <div className="texto-topo">
                      <b>{m.nome}</b>
                      <small>{m.onde}</small>
                      {mexido && (
                        <button
                          type="button"
                          className="botao limpo pequeno"
                          onClick={() => restaurar(m.id)}
                        >
                          Voltar ao texto original
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={3}
                      value={atual}
                      onChange={(e) => mudar(m.id, e.target.value)}
                    />
                    <div className="texto-campos">
                      {m.campos.map((c) => (
                        <code key={c}>{`{${c}}`}</code>
                      ))}
                    </div>
                    <p className="texto-previa">
                      {montarMensagem(atual, { ...EXEMPLO_CAMPOS, corretora: r.nomeFantasia })}
                    </p>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      ))}
    </>
  )
}
