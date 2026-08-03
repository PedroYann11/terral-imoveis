'use client'

import { useState } from 'react'
import { avisar } from '@/components/Aviso'
import EditorImovel from '@/components/painel/EditorImovel'
import { FOTO_RESERVA } from '@/lib/fotos'
import { reais } from '@/lib/masks'
import { alternarDisponibilidade, arquivarImovel, restaurarImovel } from '@/lib/store'
import { useLoja } from '@/lib/useLoja'

export default function PainelImoveis() {
  const { imoveis } = useLoja()
  const [editando, setEditando] = useState<string | null>(null)
  const [criando, setCriando] = useState(false)
  const [vendoArquivados, setVendoArquivados] = useState(false)

  const lista = imoveis.filter((i) => (vendoArquivados ? !i.ativo : i.ativo))

  return (
    <>
      <div className="painel-cabeca">
        <div>
          <span className="olho">{imoveis.filter((i) => i.ativo).length} na carteira</span>
          <h1>Imóveis</h1>
          <p>Um clique tira do ar sem apagar nada. O histórico de visitas continua de pé.</p>
        </div>
        <div className="linha-acoes">
          <button className="botao contorno" onClick={() => setVendoArquivados((v) => !v)}>
            {vendoArquivados ? 'Ver ativos' : 'Ver arquivados'}
          </button>
          <button
            className="botao"
            onClick={() => {
              setCriando(true)
              setEditando(null)
            }}
          >
            Cadastrar imóvel
          </button>
        </div>
      </div>

      {criando && <EditorImovel imovel={null} aoFechar={() => setCriando(false)} />}

      {lista.length === 0 ? (
        <div className="vazio">
          <strong>{vendoArquivados ? 'Nada arquivado' : 'Carteira vazia'}</strong>
          <p>
            {vendoArquivados
              ? 'Tudo que já foi cadastrado continua no ar.'
              : 'Cadastre o primeiro imóvel para ele aparecer no site e no mapa.'}
          </p>
        </div>
      ) : (
        lista.map((imovel) => (
          <div key={imovel.id}>
            <div className={`linha-item ${imovel.ativo ? '' : 'arquivado'}`}>
              <img src={imovel.fotos?.[0] || FOTO_RESERVA} alt="" />

              <div className="info">
                <strong>{imovel.titulo}</strong>
                <span>
                  {imovel.codigo} · {imovel.bairro}, {imovel.cidade} · {reais(imovel.preco)}
                  {imovel.finalidade === 'aluguel' ? '/mês' : ''}
                </span>
              </div>

              <div className="linha-acoes">
                {imovel.ativo && (
                  <button
                    className="interruptor"
                    aria-pressed={imovel.disponivel}
                    onClick={() => {
                      alternarDisponibilidade(imovel.id)
                      avisar(
                        imovel.disponivel
                          ? `${imovel.codigo} marcado como reservado.`
                          : `${imovel.codigo} de volta ao site.`,
                      )
                    }}
                  >
                    <i />
                    {imovel.disponivel ? 'No ar' : 'Reservado'}
                  </button>
                )}

                {imovel.ativo ? (
                  <>
                    <button
                      className="botao contorno pequeno"
                      onClick={() => {
                        setCriando(false)
                        setEditando(editando === imovel.id ? null : imovel.id)
                      }}
                    >
                      {editando === imovel.id ? 'Fechar' : 'Editar'}
                    </button>
                    <button
                      className="botao contorno pequeno"
                      onClick={() => {
                        arquivarImovel(imovel.id)
                        avisar(`${imovel.codigo} arquivado. Dá para restaurar depois.`)
                      }}
                    >
                      Arquivar
                    </button>
                  </>
                ) : (
                  <button
                    className="botao pequeno"
                    onClick={() => {
                      restaurarImovel(imovel.id)
                      avisar(`${imovel.codigo} restaurado.`)
                    }}
                  >
                    Restaurar
                  </button>
                )}
              </div>
            </div>

            {editando === imovel.id && (
              <EditorImovel imovel={imovel} aoFechar={() => setEditando(null)} />
            )}
          </div>
        ))
      )}
    </>
  )
}
