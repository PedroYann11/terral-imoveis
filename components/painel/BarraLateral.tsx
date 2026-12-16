'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NOME_NIVEL } from '@/lib/acesso'
import type { Secao } from '@/lib/acesso'
import { usePainel } from '@/lib/dados/painel'
import { iniciais } from '@/lib/formato'
import Icone from '@/components/base/Icone'
import type { NomeIcone } from '@/components/base/Icone'

/**
 * Um componente só para as duas formas: coluna à esquerda no computador,
 * barra de ícones no rodapé do celular.
 */

const DESTINO: Record<Secao, { nome: string; curto: string; href: string; icone: NomeIcone }> = {
  inicio: { nome: 'Início', curto: 'Início', href: '/painel', icone: 'painel' },
  imoveis: { nome: 'Imóveis', curto: 'Imóveis', href: '/painel/imoveis', icone: 'casa' },
  pessoas: { nome: 'Pessoas', curto: 'Pessoas', href: '/painel/pessoas', icone: 'pessoas' },
  visitas: { nome: 'Visitas', curto: 'Visitas', href: '/painel/visitas', icone: 'agenda' },
  negocios: { nome: 'Negócios', curto: 'Negócios', href: '/painel/negocios', icone: 'funil' },
  locacao: { nome: 'Locação', curto: 'Locação', href: '/painel/locacao', icone: 'contrato' },
  financeiro: { nome: 'Financeiro', curto: 'Dinheiro', href: '/painel/financeiro', icone: 'dinheiro' },
  aparencia: { nome: 'Aparência', curto: 'Site', href: '/painel/aparencia', icone: 'pincel' },
  equipe: { nome: 'Equipe', curto: 'Equipe', href: '/painel/equipe', icone: 'equipe' },
}

/** Onde cada grupo começa, para a coluna do computador respirar. */
const GRUPOS: Array<{ titulo: string; secoes: Secao[] }> = [
  { titulo: '', secoes: ['inicio'] },
  { titulo: 'O dia a dia', secoes: ['imoveis', 'pessoas', 'visitas'] },
  { titulo: 'O que fecha', secoes: ['negocios', 'locacao', 'financeiro'] },
  { titulo: 'A corretora', secoes: ['aparencia', 'equipe'] },
]

export default function BarraLateral() {
  const { membro, secoes, dados, tudo } = usePainel()
  const caminho = usePathname()

  const ativo = (href: string) =>
    href === '/painel' ? caminho === '/painel' : caminho?.startsWith(href)

  /** Quantas linhas pedem atenção em cada seção. */
  const hoje = new Date().toISOString().slice(0, 10)
  const contas: Partial<Record<Secao, number>> = {
    visitas: dados.visitas.filter((v) => v.data >= hoje && v.status === 'marcada').length,
    pessoas: dados.pessoas.filter((p) => p.ativo && !p.corretorId && p.papeis.includes('interessado'))
      .length,
    financeiro: dados.parcelas.filter((p) => p.status === 'atrasada').length,
  }

  const visiveis = GRUPOS.map((grupo) => ({
    ...grupo,
    secoes: grupo.secoes.filter((s) => secoes.includes(s)),
  })).filter((grupo) => grupo.secoes.length > 0)

  return (
    <>
      {/* ---------- computador ---------- */}
      <aside className="lateral">
        <Link href="/" className="lateral-marca">
          <span className="lateral-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
              <path d="M3 10.5 12 3l9 7.5M5.5 9.5V20h13V9.5" />
            </svg>
          </span>
          <span>
            <b>{tudo.aparencia.nomeFantasia}</b>
            <small>Painel</small>
          </span>
        </Link>

        <nav className="lateral-menu">
          {visiveis.map((grupo) => (
            <div key={grupo.titulo || 'topo'} className="lateral-grupo">
              {grupo.titulo && <p className="lateral-titulo">{grupo.titulo}</p>}
              {grupo.secoes.map((secao) => {
                const destino = DESTINO[secao]
                const conta = contas[secao] ?? 0
                return (
                  <Link
                    key={secao}
                    href={destino.href}
                    className={`lateral-item${ativo(destino.href) ? ' atual' : ''}`}
                  >
                    <Icone nome={destino.icone} tamanho={17} />
                    <span>{destino.nome}</span>
                    {conta > 0 && <b className="lateral-conta">{conta}</b>}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {membro && (
          <div className="lateral-pe">
            <span className="demo-bolha pequena" style={{ background: membro.cor }}>
              {iniciais(membro.nome)}
            </span>
            <span className="lateral-quem">
              <b>{membro.nome}</b>
              <small>{NOME_NIVEL[membro.nivel]}</small>
            </span>
          </div>
        )}
      </aside>

      {/* ---------- celular ---------- */}
      <nav className="rodape-menu">
        {visiveis
          .flatMap((g) => g.secoes)
          .map((secao) => {
            const destino = DESTINO[secao]
            const conta = contas[secao] ?? 0
            return (
              <Link
                key={secao}
                href={destino.href}
                className={`rodape-item${ativo(destino.href) ? ' atual' : ''}`}
              >
                <span className="rodape-icone">
                  <Icone nome={destino.icone} tamanho={20} />
                  {conta > 0 && <i className="rodape-ponto" />}
                </span>
                <span>{destino.curto}</span>
              </Link>
            )
          })}
      </nav>
    </>
  )
}
