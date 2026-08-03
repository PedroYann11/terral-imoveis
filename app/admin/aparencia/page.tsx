'use client'

import { useState } from 'react'
import { avisar } from '@/components/Aviso'
import { DIAS_SEMANA, dataCurta, hojeISO, somarDias } from '@/lib/masks'
import {
  TEMA_PADRAO,
  alternarBloqueio,
  definirDisponibilidade,
  definirTema,
  restaurarDemonstracao,
} from '@/lib/store'
import { useLoja } from '@/lib/useLoja'

const PALETAS = [
  { nome: 'Mata seca', primaria: '#1d4e42', destaque: '#e8a33d' },
  { nome: 'Barro', primaria: '#7a3b28', destaque: '#e0b354' },
  { nome: 'Serra', primaria: '#24405e', destaque: '#57b3a0' },
  { nome: 'Noite', primaria: '#2b2b3c', destaque: '#c96a4b' },
]

export default function PainelAparencia() {
  const { tema, disponibilidade, bloqueios } = useLoja()
  const [novaData, setNovaData] = useState(somarDias(hojeISO(), 7))

  return (
    <>
      <div className="painel-cabeca">
        <div>
          <span className="olho">Identidade e agenda</span>
          <h1>Aparência</h1>
          <p>As cores mudam o site inteiro na hora — todas as telas leem as mesmas duas variáveis.</p>
        </div>
      </div>

      <div className="painel-grade">
        <div className="bloco">
          <h2>Cores da marca</h2>
          <p>Escolha uma paleta pronta ou acerte no seletor.</p>

          <div className="amostras" style={{ marginBottom: 22 }}>
            {PALETAS.map((paleta) => (
              <button
                key={paleta.nome}
                className="amostra"
                title={paleta.nome}
                aria-label={paleta.nome}
                aria-pressed={tema.primaria === paleta.primaria && tema.destaque === paleta.destaque}
                style={{ background: `linear-gradient(135deg, ${paleta.primaria} 55%, ${paleta.destaque} 55%)` }}
                onClick={() => {
                  definirTema(paleta)
                  avisar(`Paleta ${paleta.nome} aplicada.`)
                }}
              />
            ))}
          </div>

          <div className="dupla">
            <label className="campo">
              <span>Cor principal</span>
              <input
                type="color"
                className="seletor-cor"
                value={tema.primaria}
                onChange={(e) => definirTema({ primaria: e.target.value })}
              />
            </label>
            <label className="campo">
              <span>Cor de destaque</span>
              <input
                type="color"
                className="seletor-cor"
                value={tema.destaque}
                onChange={(e) => definirTema({ destaque: e.target.value })}
              />
            </label>
          </div>

          <div className="linha-acoes">
            <button
              className="botao contorno pequeno"
              onClick={() => {
                definirTema(TEMA_PADRAO)
                avisar('Cores originais de volta.')
              }}
            >
              Voltar ao padrão
            </button>
          </div>

          <div
            style={{
              marginTop: 24,
              padding: 20,
              borderRadius: 'var(--raio-g)',
              background: 'var(--gradiente-marca)',
              color: '#fff',
            }}
          >
            <strong style={{ fontFamily: 'var(--display)', textTransform: 'uppercase' }}>
              Prévia do gradiente
            </strong>
            <p style={{ color: 'rgba(255,255,255,.75)', fontSize: 14, marginTop: 6 }}>
              É este bloco que aparece na confirmação de visita e no cartão de destaque do resumo.
            </p>
          </div>
        </div>

        <div className="bloco">
          <h2>Dias de visita</h2>
          <p>O site só oferece horário dentro do que estiver aberto aqui.</p>

          {DIAS_SEMANA.map((nome, dia) => {
            const config = disponibilidade[dia]
            return (
              <div
                key={dia}
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  padding: '10px 0',
                  borderBottom: '1px solid var(--linha)',
                }}
              >
                <button
                  className="interruptor"
                  aria-pressed={config.aberto}
                  onClick={() => definirDisponibilidade(dia, { aberto: !config.aberto })}
                  style={{ width: 128 }}
                >
                  <i />
                  {nome}
                </button>

                <input
                  type="time"
                  value={config.inicio}
                  disabled={!config.aberto}
                  onChange={(e) => definirDisponibilidade(dia, { inicio: e.target.value })}
                  style={{ padding: '7px 9px', border: '1px solid var(--linha-forte)', borderRadius: 4 }}
                />
                <span style={{ color: 'var(--texto-suave)' }}>até</span>
                <input
                  type="time"
                  value={config.fim}
                  disabled={!config.aberto}
                  onChange={(e) => definirDisponibilidade(dia, { fim: e.target.value })}
                  style={{ padding: '7px 9px', border: '1px solid var(--linha-forte)', borderRadius: 4 }}
                />
                <select
                  value={config.intervalo}
                  disabled={!config.aberto}
                  onChange={(e) => definirDisponibilidade(dia, { intervalo: Number(e.target.value) })}
                  style={{ padding: '7px 9px', border: '1px solid var(--linha-forte)', borderRadius: 4 }}
                >
                  <option value={30}>a cada 30 min</option>
                  <option value={60}>a cada 1 h</option>
                  <option value={90}>a cada 1 h 30</option>
                </select>
              </div>
            )
          })}
        </div>
      </div>

      <div className="painel-grade">
        <div className="bloco">
          <h2>Datas bloqueadas</h2>
          <p>Feriado, mutirão, agenda cheia: o dia some do site sem mexer na semana.</p>

          <div className="linha-acoes" style={{ marginBottom: 16 }}>
            <input
              type="date"
              value={novaData}
              min={hojeISO()}
              onChange={(e) => setNovaData(e.target.value)}
              style={{ padding: '10px 12px', border: '1px solid var(--linha-forte)', borderRadius: 4 }}
            />
            <button
              className="botao pequeno"
              onClick={() => {
                alternarBloqueio(novaData)
                avisar(`${dataCurta(novaData)} bloqueado.`)
              }}
              disabled={bloqueios.includes(novaData)}
            >
              Bloquear data
            </button>
          </div>

          {bloqueios.length === 0 ? (
            <div className="vazio">
              <strong>Nenhuma data bloqueada</strong>
              <p>A agenda segue a semana configurada ao lado.</p>
            </div>
          ) : (
            <div className="linha-acoes">
              {bloqueios.map((data) => (
                <button
                  key={data}
                  className="pilula"
                  onClick={() => {
                    alternarBloqueio(data)
                    avisar(`${dataCurta(data)} liberado.`)
                  }}
                >
                  {dataCurta(data)} ×
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bloco">
          <h2>Dados da demonstração</h2>
          <p>Tudo fica no localStorage deste navegador. Nada sai daqui.</p>
          <button
            className="botao contorno"
            onClick={() => {
              restaurarDemonstracao()
              avisar('Carteira, agenda e cores voltaram ao estado inicial.')
            }}
          >
            Restaurar dados originais
          </button>
        </div>
      </div>
    </>
  )
}
