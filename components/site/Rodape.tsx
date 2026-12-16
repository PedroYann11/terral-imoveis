'use client'

import Link from 'next/link'
import Icone from '@/components/base/Icone'
import { useArmazem } from '@/lib/dados/armazem'
import { linkWhatsapp } from '@/lib/mensagens'
import { telefone as formatarTelefone } from '@/lib/formato'

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

/** Junta os dias seguidos com o mesmo horário: "Segunda a sexta, 8h às 18h". */
function horarioEmFrases(horarios: { dia: number; aberto: boolean; inicio: string; fim: string }[]) {
  const ordem = [...horarios].sort((a, b) => a.dia - b.dia)
  const frases: string[] = []
  let bloco: typeof ordem = []

  const fechar = () => {
    if (!bloco.length) return
    const primeiro = bloco[0]
    const ultimo = bloco[bloco.length - 1]
    const nome =
      bloco.length === 1
        ? DIAS[primeiro.dia]
        : `${DIAS[primeiro.dia]} a ${DIAS[ultimo.dia].toLowerCase()}`
    frases.push(
      primeiro.aberto
        ? `${nome}, ${primeiro.inicio.replace(':00', 'h')} às ${primeiro.fim.replace(':00', 'h')}`
        : `${nome}, fechado`,
    )
    bloco = []
  }

  ordem.forEach((h) => {
    const ultimo = bloco[bloco.length - 1]
    const igual =
      ultimo && ultimo.aberto === h.aberto && ultimo.inicio === h.inicio && ultimo.fim === h.fim
    if (igual) bloco.push(h)
    else {
      fechar()
      bloco = [h]
    }
  })
  fechar()
  return frases
}

export default function Rodape() {
  const { dados } = useArmazem()
  const a = dados.aparencia

  return (
    <footer className="rodape">
      <div className="rodape-dentro">
        <div className="rodape-marca">
          <span className="marca-selo">
            <Icone nome="casa" tamanho={18} />
          </span>
          <b>{a.nomeFantasia}</b>
          <small>{a.creci}</small>
          <p>{a.sobre}</p>
          <div className="rodape-redes">
            {a.instagram && (
              <a href={`https://instagram.com/${a.instagram}`} target="_blank" rel="noreferrer">
                @{a.instagram}
              </a>
            )}
            {a.facebook && (
              <a href={`https://facebook.com/${a.facebook}`} target="_blank" rel="noreferrer">
                Facebook
              </a>
            )}
          </div>
        </div>

        <div className="rodape-coluna">
          <h3>Imóveis</h3>
          <Link href="/imoveis?fin=venda">À venda</Link>
          <Link href="/imoveis?fin=aluguel">Para alugar</Link>
          <Link href="/imoveis?tipo=casa">Casas</Link>
          <Link href="/imoveis?tipo=apartamento">Apartamentos</Link>
          <Link href="/imoveis?tipo=terreno">Terrenos</Link>
        </div>

        <div className="rodape-coluna">
          <h3>Onde ficamos</h3>
          <p>{a.endereco}</p>
          {horarioEmFrases(a.horarios).map((f) => (
            <p key={f}>{f}</p>
          ))}
        </div>

        <div className="rodape-coluna">
          <h3>Falar com a gente</h3>
          <a href={linkWhatsapp(a.whatsapp, 'Olá! Vim pelo site.')} target="_blank" rel="noreferrer">
            <Icone nome="whatsapp" tamanho={14} />
            {formatarTelefone(a.whatsapp)}
          </a>
          {a.whatsapp2 && (
            <a
              href={linkWhatsapp(a.whatsapp2, 'Olá! Vim pelo site.')}
              target="_blank"
              rel="noreferrer"
            >
              <Icone nome="whatsapp" tamanho={14} />
              {formatarTelefone(a.whatsapp2)}
            </a>
          )}
          <a href={`tel:${a.telefone.replace(/\D/g, '')}`}>
            <Icone nome="telefone" tamanho={14} />
            {formatarTelefone(a.telefone)}
          </a>
          <a href={`mailto:${a.email}`}>
            <Icone nome="email" tamanho={14} />
            {a.email}
          </a>
        </div>
      </div>

      <div className="rodape-fim">
        <p>
          {a.nomeFantasia} · {a.creci} — demonstração com imóveis, pessoas e valores fictícios.
        </p>
        <Link href="/painel">Painel da corretora</Link>
      </div>
    </footer>
  )
}
