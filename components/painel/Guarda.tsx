'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Icone from '@/components/base/Icone'
import { usePainel } from '@/lib/dados/painel'
import { EXPLICA_NIVEL, NOME_NIVEL, podeVerSecao } from '@/lib/acesso'
import type { Secao } from '@/lib/acesso'

/**
 * O endereço não é permissão.
 *
 * O menu já esconde o que o nível não vê, mas esconder não é proteger:
 * basta digitar /painel/financeiro. Aqui a tela inteira é recusada, num
 * lugar só, para todas as rotas do painel.
 *
 * E isto também não é a fronteira de verdade. Quando o banco entrar, a
 * RLS recusa a linha no servidor; o navegador nunca é a última palavra.
 */
const SECAO_DA_ROTA: Array<[string, Secao]> = [
  ['/painel/imoveis', 'imoveis'],
  ['/painel/pessoas', 'pessoas'],
  ['/painel/visitas', 'visitas'],
  ['/painel/negocios', 'negocios'],
  ['/painel/locacao', 'locacao'],
  ['/painel/financeiro', 'financeiro'],
  ['/painel/aparencia', 'aparencia'],
  ['/painel/equipe', 'equipe'],
]

export default function Guarda({ children }: { children: React.ReactNode }) {
  const { membro, carregado } = usePainel()
  const caminho = usePathname() ?? ''

  const achado = SECAO_DA_ROTA.find(([rota]) => caminho.startsWith(rota))
  const secao: Secao = achado ? achado[1] : 'inicio'

  // Enquanto a sessão não carregou, não decide nada: recusar cedo faria a
  // tela piscar "sem acesso" para quem tem acesso.
  if (!carregado) return <>{children}</>

  if (podeVerSecao(membro, secao)) return <>{children}</>

  return (
    <div className="tela">
      <div className="sem-acesso">
        <Icone nome="alerta" tamanho={28} />
        <h1>Esta parte não é do seu acesso</h1>
        <p>
          {membro ? (
            <>
              <b>{membro.nome}</b> entra como <b>{NOME_NIVEL[membro.nivel].toLowerCase()}</b>.{' '}
              {EXPLICA_NIVEL[membro.nivel]}
            </>
          ) : (
            'Entre de novo para continuar.'
          )}
        </p>
        <p className="nota">
          O menu esconde o que o seu nível não vê, mas esconder não é proteger — o endereço
          direto também é recusado. No sistema com banco, quem recusa é o próprio banco.
        </p>
        <Link href="/painel" className="botao">
          Voltar para o início
        </Link>
      </div>
    </div>
  )
}
