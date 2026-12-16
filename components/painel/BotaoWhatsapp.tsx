'use client'

import { useArmazem } from '@/lib/dados/armazem'
import { linkWhatsapp, mensagemPorId, montarMensagem } from '@/lib/mensagens'
import { telefone as formatarTelefone } from '@/lib/formato'
import Icone from '@/components/base/Icone'
import type { Pessoa } from '@/lib/tipos'

/**
 * Abre o WhatsApp com o texto do catálogo já digitado. O envio é da
 * pessoa — o painel nunca manda sozinho.
 *
 * Quando o cliente tem dois números, sai um botão por número: é o que
 * evita mandar para o telefone do trabalho às dez da noite.
 */
export default function BotaoWhatsapp({
  pessoa,
  mensagem,
  campos,
  rotulo,
  pequeno = true,
}: {
  pessoa: Pessoa | undefined
  /** Id do catálogo em `lib/mensagens.ts`. */
  mensagem: string
  campos: Record<string, string | number>
  rotulo?: string
  pequeno?: boolean
}) {
  const { dados } = useArmazem()

  if (!pessoa) return null

  const numeros = [pessoa.telefone, pessoa.telefone2].filter(Boolean)
  if (numeros.length === 0) return null

  const texto = montarMensagem(mensagemPorId(mensagem, dados.aparencia.mensagens), {
    ...campos,
    nome: campos.nome ?? pessoa.nome,
    corretora: dados.aparencia.nomeFantasia,
  })

  return (
    <>
      {numeros.map((numero, i) => (
        <a
          key={numero}
          href={linkWhatsapp(numero, texto)}
          target="_blank"
          rel="noopener noreferrer"
          className={`botao contorno${pequeno ? ' pequeno' : ''} zap`}
          data-dica={`Abre o WhatsApp de ${formatarTelefone(numero)} com o texto pronto. Você decide mandar.`}
        >
          <Icone nome="whatsapp" tamanho={15} />
          {rotulo ?? 'WhatsApp'}
          {numeros.length > 1 && <b className="zap-numero">{i + 1}</b>}
        </a>
      ))}
    </>
  )
}
