'use client'

import Link from 'next/link'
import { avisar } from './Aviso'

export default function Rodape() {
  const simular = (canal: string) => () =>
    avisar(`Demonstração: aqui abriria ${canal}. Nada é enviado de verdade.`)

  return (
    <footer className="rodape" id="atendimento">
      <div className="envelope">
        <div>
          <h4>Terral Imóveis</h4>
          <p style={{ maxWidth: '34ch', fontSize: 15 }}>
            Corretagem no Cariri cearense desde 2012. Juazeiro do Norte, Crato e
            Barbalha — os três em um raio de trinta minutos.
          </p>
          <p style={{ fontFamily: 'var(--dado)', fontSize: 12, letterSpacing: '0.08em' }}>
            CRECI-CE 12.884-J
          </p>
        </div>

        <div>
          <h4>Falar com a equipe</h4>
          <ul>
            <li>
              <button className="link-botao" onClick={simular('a conversa no WhatsApp')}>
                (88) 9 9271-7158
              </button>
            </li>
            <li>
              <button className="link-botao" onClick={simular('o cliente de e-mail')}>
                contato@terralimoveis.com.br
              </button>
            </li>
            <li>Rua São Pedro, 310 — Centro, Juazeiro do Norte</li>
            <li>Segunda a sexta, 8h às 18h · Sábado até meio-dia</li>
          </ul>
        </div>

        <div>
          <h4>Ir para</h4>
          <ul>
            <li>
              <Link href="/imoveis">Todos os imóveis</Link>
            </li>
            <li>
              <Link href="/imoveis?finalidade=venda">À venda</Link>
            </li>
            <li>
              <Link href="/imoveis?finalidade=aluguel">Para alugar</Link>
            </li>
            <li>
              <Link href="/admin">Painel da imobiliária</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="envelope fim">
        <span>Projeto de portfólio · dados fictícios, sem servidor</span>
        <span>Next.js · TypeScript · CSS puro</span>
      </div>
    </footer>
  )
}
