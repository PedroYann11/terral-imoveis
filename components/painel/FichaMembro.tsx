'use client'

import { useEffect, useMemo, useState } from 'react'
import Folha from '@/components/base/Folha'
import Icone from '@/components/base/Icone'
import { usePainel } from '@/lib/dados/painel'
import { CORES_EQUIPE } from '@/lib/dados/armazem'
import { EXPLICA_NIVEL, NOME_NIVEL } from '@/lib/acesso'
import { data, iniciais, plural, reais } from '@/lib/formato'
import type { Membro, Nivel } from '@/lib/tipos'

const NIVEIS: Nivel[] = ['dono', 'corretor', 'atendimento']

/** O que esta pessoa carrega hoje. É o que decide se dá para desligar. */
export function carteiraDe(
  dados: ReturnType<typeof usePainel>['tudo'],
  id: string,
): { imoveis: number; pessoas: number; negocios: number; visitas: number; comissao: number } {
  const abertos = new Set(['interesse', 'visita', 'proposta', 'documentacao'])
  return {
    imoveis: dados.imoveis.filter((i) => i.corretorId === id && i.ativo).length,
    pessoas: dados.pessoas.filter((p) => p.corretorId === id && p.ativo).length,
    negocios: dados.negocios.filter((n) => n.corretorId === id && abertos.has(n.etapa)).length,
    visitas: dados.visitas.filter(
      (v) => v.corretorId === id && (v.status === 'marcada' || v.status === 'confirmada'),
    ).length,
    comissao: dados.comissoes
      .filter((c) => c.corretorId === id && c.status === 'recebida')
      .reduce((s, c) => s + c.parteCorretor, 0),
  }
}

export default function FichaMembro({
  membro,
  aoFechar,
}: {
  membro: Membro | null
  aoFechar: () => void
}) {
  const { tudo, acoes, membro: quemOlha, pode } = usePainel()
  const [r, definir] = useState<Membro | null>(membro)
  const [desligando, desligar] = useState(false)
  const [herdeiro, definirHerdeiro] = useState('')

  useEffect(() => {
    definir(membro)
    desligar(false)
    definirHerdeiro('')
  }, [membro])

  const carteira = useMemo(
    () => (membro ? carteiraDe(tudo, membro.id) : null),
    [tudo, membro],
  )

  if (!r || !membro || !carteira) return null

  const campo = <C extends keyof Membro>(chave: C, valor: Membro[C]) =>
    definir({ ...r, [chave]: valor })

  const souEu = quemOlha?.id === r.id
  const podeGerir = pode('gerir-equipe')
  const temCarteira = carteira.imoveis + carteira.pessoas + carteira.negocios + carteira.visitas > 0
  const outros = tudo.membros.filter((m) => m.id !== r.id && m.ativo && m.nivel !== 'atendimento')

  const salvar = () => {
    acoes.salvarMembro(r)
    aoFechar()
  }

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      titulo={r.nome || 'Nova pessoa na equipe'}
      linha={
        <>
          {NOME_NIVEL[r.nivel]} · na casa desde {data(r.entrouEm)}
          {!r.ativo && ' · desligado'}
        </>
      }
      acoes={
        desligando ? (
          <>
            <button type="button" className="botao limpo" onClick={() => desligar(false)}>
              Voltar
            </button>
            <button
              type="button"
              className="botao perigo"
              onClick={() => {
                if (herdeiro) acoes.transferirCarteira(r.id, herdeiro)
                acoes.desligarMembro(r.id)
                aoFechar()
              }}
              disabled={temCarteira && !herdeiro}
            >
              <Icone nome="sair" tamanho={15} />
              Desligar {r.nome.split(' ')[0]}
            </button>
          </>
        ) : podeGerir ? (
          <>
            {r.ativo ? (
              !souEu && (
                <button
                  type="button"
                  className="botao limpo perigo-texto"
                  onClick={() => desligar(true)}
                >
                  Desligar
                </button>
              )
            ) : (
              <button
                type="button"
                className="botao limpo"
                onClick={() => {
                  acoes.religarMembro(r.id)
                  aoFechar()
                }}
              >
                Voltar para a equipe
              </button>
            )}
            <button type="button" className="botao" onClick={salvar} disabled={!r.nome.trim()}>
              <Icone nome="certo" tamanho={15} />
              Salvar
            </button>
          </>
        ) : undefined
      }
    >
      {desligando ? (
        <div className="confirma">
          <h3>Desligar {r.nome}?</h3>
          {temCarteira ? (
            <>
              <p>
                Ele ainda responde por {plural(carteira.imoveis, 'imóvel', 'imóveis')},{' '}
                {plural(carteira.pessoas, 'cliente', 'clientes')},{' '}
                {plural(carteira.negocios, 'negócio aberto', 'negócios abertos')} e{' '}
                {plural(carteira.visitas, 'visita marcada', 'visitas marcadas')}. Escolha quem
                assume — nada some, só troca de mão.
              </p>
              <label className="campo">
                <span>Quem assume a carteira</span>
                <select value={herdeiro} onChange={(e) => definirHerdeiro(e.target.value)}>
                  <option value="">Escolha um corretor</option>
                  {outros.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </label>
              <p className="nota">
                A comissão que ele já recebeu continua no nome dele no histórico. Transferir
                carteira não reescreve venda fechada.
              </p>
            </>
          ) : (
            <p>
              Ele não responde por nenhum imóvel, cliente ou visita em aberto. Desligar só tira o
              acesso — o histórico dele fica.
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="grade-campos">
            <label className="campo largo">
              <span>Nome</span>
              <input
                value={r.nome}
                onChange={(e) => campo('nome', e.target.value)}
                placeholder="Nome e sobrenome"
                disabled={!podeGerir}
              />
            </label>

            <label className="campo">
              <span>Telefone</span>
              <input
                value={r.telefone}
                onChange={(e) => campo('telefone', e.target.value)}
                disabled={!podeGerir}
              />
            </label>

            <label className="campo">
              <span>E-mail</span>
              <input
                value={r.email}
                onChange={(e) => campo('email', e.target.value)}
                disabled={!podeGerir}
              />
            </label>

            <label className="campo">
              <span>CRECI</span>
              <input
                value={r.creci}
                onChange={(e) => campo('creci', e.target.value)}
                placeholder={r.nivel === 'atendimento' ? 'não precisa' : 'CRECI-CE 00.000-F'}
                disabled={!podeGerir}
              />
            </label>

            <label className="campo">
              <span>Entrou em</span>
              <input
                type="date"
                value={r.entrouEm}
                onChange={(e) => campo('entrouEm', e.target.value)}
                disabled={!podeGerir}
              />
            </label>

            <div className="separador largo">
              <span>O que vê no painel</span>
            </div>

            <div className="niveis largo">
              {NIVEIS.map((nivel) => (
                <button
                  key={nivel}
                  type="button"
                  className={`nivel${r.nivel === nivel ? ' atual' : ''}`}
                  onClick={() => podeGerir && campo('nivel', nivel)}
                  disabled={!podeGerir || (souEu && r.nivel === 'dono')}
                >
                  <b>{NOME_NIVEL[nivel]}</b>
                  <small>{EXPLICA_NIVEL[nivel]}</small>
                </button>
              ))}
            </div>

            {souEu && r.nivel === 'dono' && (
              <p className="nota largo">
                <Icone nome="info" tamanho={13} />
                Você não muda o seu próprio nível. É o que impede o dono de se trancar fora do
                painel sem querer.
              </p>
            )}

            <div className="separador largo">
              <span>Cor da etiqueta</span>
            </div>

            <div className="cores largo">
              {CORES_EQUIPE.map((cor) => (
                <button
                  key={cor}
                  type="button"
                  className={`cor${r.cor === cor ? ' atual' : ''}`}
                  style={{ background: cor }}
                  onClick={() => podeGerir && campo('cor', cor)}
                  aria-label={`Cor ${cor}`}
                >
                  {r.cor === cor && <Icone nome="certo" tamanho={14} />}
                </button>
              ))}
              <span className="bolha grande" style={{ background: r.cor }}>
                {iniciais(r.nome || '??')}
              </span>
            </div>
          </div>

          {r.nivel !== 'atendimento' && (
            <>
              <div className="separador">
                <span>A carteira de hoje</span>
              </div>
              <div className="numeros">
                <div>
                  <b>{carteira.imoveis}</b>
                  <small>imóveis</small>
                </div>
                <div>
                  <b>{carteira.pessoas}</b>
                  <small>clientes</small>
                </div>
                <div>
                  <b>{carteira.negocios}</b>
                  <small>negócios abertos</small>
                </div>
                <div>
                  <b>{carteira.visitas}</b>
                  <small>visitas marcadas</small>
                </div>
                {pode('ver-dinheiro') && (
                  <div>
                    <b>{reais(carteira.comissao)}</b>
                    <small>comissão já recebida</small>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </Folha>
  )
}
