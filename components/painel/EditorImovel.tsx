'use client'

import { useState } from 'react'
import { avisar } from '@/components/Aviso'
import { prepararFoto } from '@/lib/imagem'
import { mascaraMoeda, numeroDaMoeda } from '@/lib/masks'
import { atualizarImovel, criarImovel } from '@/lib/store'
import type { Imovel, TipoImovel } from '@/lib/tipos'

type Props = {
  imovel: Imovel | null
  aoFechar: () => void
}

const TIPOS: TipoImovel[] = ['casa', 'apartamento', 'terreno', 'comercial', 'rural']

export default function EditorImovel({ imovel, aoFechar }: Props) {
  const [dados, setDados] = useState<Imovel>(
    () =>
      imovel ?? {
        id: '',
        codigo: '',
        titulo: '',
        tipo: 'casa',
        finalidade: 'venda',
        preco: 0,
        condominio: 0,
        quartos: 3,
        banheiros: 2,
        vagas: 1,
        area: 0,
        bairro: '',
        cidade: 'Juazeiro do Norte',
        endereco: '',
        lat: -7.213,
        lng: -39.315,
        descricao: '',
        destaques: [],
        fotos: [],
        disponivel: true,
        ativo: true,
        visualizacoes: 0,
        criadoEm: '',
      },
  )
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  const mudar = <C extends keyof Imovel>(campo: C, valor: Imovel[C]) =>
    setDados((atual) => ({ ...atual, [campo]: valor }))

  async function receberFotos(arquivos: FileList | null) {
    if (!arquivos?.length) return
    setEnviando(true)
    try {
      const novas: string[] = []
      for (const arquivo of Array.from(arquivos).slice(0, 6)) {
        novas.push(await prepararFoto(arquivo))
      }
      setDados((atual) => ({ ...atual, fotos: [...atual.fotos, ...novas].slice(0, 8) }))
    } catch {
      avisar('Não deu para ler uma das imagens. Tente outro arquivo.')
    } finally {
      setEnviando(false)
    }
  }

  function salvar() {
    if (dados.titulo.trim().length < 4) {
      setErro('O título precisa dizer o que é o imóvel.')
      return
    }
    if (dados.preco <= 0) {
      setErro('Informe o valor de venda ou o aluguel mensal.')
      return
    }
    setErro('')

    if (imovel) {
      atualizarImovel(imovel.id, dados)
      avisar(`${imovel.codigo} atualizado.`)
    } else {
      const novo = criarImovel(dados)
      avisar(`${novo.codigo} cadastrado e já no ar.`)
    }
    aoFechar()
  }

  return (
    <div className="editor">
      <div className="miniaturas">
        {dados.fotos.map((endereco, indice) => (
          <figure key={indice}>
            <img src={endereco} alt={`Foto ${indice + 1}`} />
            <button
              type="button"
              aria-label={`Remover foto ${indice + 1}`}
              onClick={() =>
                setDados((atual) => ({ ...atual, fotos: atual.fotos.filter((_, i) => i !== indice) }))
              }
            >
              ×
            </button>
          </figure>
        ))}
        <label className="envio">
          {enviando ? 'Preparando…' : 'Adicionar fotos'}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => receberFotos(e.target.files)}
          />
        </label>
      </div>
      <p style={{ fontSize: 12, color: 'var(--texto-suave)', marginBottom: 18 }}>
        As fotos são cortadas em 4:3 e reduzidas a 1000 px aqui no navegador antes de salvar.
      </p>

      <label className="campo">
        <span>Título do anúncio</span>
        <input
          value={dados.titulo}
          onChange={(e) => mudar('titulo', e.target.value)}
          placeholder="Casa térrea com quintal no Seminário"
        />
      </label>

      <div className="dupla">
        <label className="campo">
          <span>Tipo</span>
          <select value={dados.tipo} onChange={(e) => mudar('tipo', e.target.value as TipoImovel)}>
            {TIPOS.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Finalidade</span>
          <select
            value={dados.finalidade}
            onChange={(e) => mudar('finalidade', e.target.value as 'venda' | 'aluguel')}
          >
            <option value="venda">venda</option>
            <option value="aluguel">aluguel</option>
          </select>
        </label>
      </div>

      <div className="dupla">
        <label className="campo">
          <span>{dados.finalidade === 'aluguel' ? 'Aluguel mensal' : 'Valor de venda'}</span>
          <input
            inputMode="numeric"
            value={mascaraMoeda(dados.preco)}
            onChange={(e) => mudar('preco', numeroDaMoeda(e.target.value))}
            placeholder="R$ 0"
          />
        </label>

        <label className="campo">
          <span>Condomínio (opcional)</span>
          <input
            inputMode="numeric"
            value={mascaraMoeda(dados.condominio)}
            onChange={(e) => mudar('condominio', numeroDaMoeda(e.target.value))}
            placeholder="R$ 0"
          />
        </label>
      </div>

      <div className="dupla">
        <label className="campo">
          <span>Quartos</span>
          <input
            type="number"
            min={0}
            value={dados.quartos}
            onChange={(e) => mudar('quartos', Number(e.target.value))}
          />
        </label>
        <label className="campo">
          <span>Banheiros</span>
          <input
            type="number"
            min={0}
            value={dados.banheiros}
            onChange={(e) => mudar('banheiros', Number(e.target.value))}
          />
        </label>
      </div>

      <div className="dupla">
        <label className="campo">
          <span>Vagas</span>
          <input
            type="number"
            min={0}
            value={dados.vagas}
            onChange={(e) => mudar('vagas', Number(e.target.value))}
          />
        </label>
        <label className="campo">
          <span>Área (m²)</span>
          <input
            type="number"
            min={0}
            value={dados.area}
            onChange={(e) => mudar('area', Number(e.target.value))}
          />
        </label>
      </div>

      <div className="dupla">
        <label className="campo">
          <span>Bairro</span>
          <input value={dados.bairro} onChange={(e) => mudar('bairro', e.target.value)} />
        </label>
        <label className="campo">
          <span>Cidade</span>
          <input value={dados.cidade} onChange={(e) => mudar('cidade', e.target.value)} />
        </label>
      </div>

      <label className="campo">
        <span>Endereço</span>
        <input
          value={dados.endereco}
          onChange={(e) => mudar('endereco', e.target.value)}
          placeholder="Rua, número e complemento"
        />
      </label>

      <div className="dupla">
        <label className="campo">
          <span>Latitude</span>
          <input
            type="number"
            step="0.0001"
            value={dados.lat}
            onChange={(e) => mudar('lat', Number(e.target.value))}
          />
        </label>
        <label className="campo">
          <span>Longitude</span>
          <input
            type="number"
            step="0.0001"
            value={dados.lng}
            onChange={(e) => mudar('lng', Number(e.target.value))}
          />
        </label>
      </div>
      <p style={{ fontSize: 12, color: 'var(--texto-suave)', margin: '-8px 0 18px' }}>
        É o par que posiciona o alfinete no mapa. Copie do Google Maps clicando com
        o botão direito no ponto exato.
      </p>

      <label className="campo">
        <span>Descrição</span>
        <textarea value={dados.descricao} onChange={(e) => mudar('descricao', e.target.value)} />
      </label>

      <label className="campo">
        <span>Destaques, separados por vírgula</span>
        <input
          value={dados.destaques.join(', ')}
          onChange={(e) =>
            mudar(
              'destaques',
              e.target.value
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
            )
          }
          placeholder="Quintal com cajueiro, Aceita pet"
        />
      </label>

      {erro && <em className="erro" style={{ marginBottom: 14 }}>{erro}</em>}

      <div className="linha-acoes">
        <button className="botao" onClick={salvar}>
          {imovel ? 'Salvar alterações' : 'Cadastrar imóvel'}
        </button>
        <button className="botao contorno" onClick={aoFechar}>
          Cancelar
        </button>
      </div>
    </div>
  )
}
