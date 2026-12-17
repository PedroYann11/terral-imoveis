'use client'

import { useMemo, useState } from 'react'
import Folha from '@/components/base/Folha'
import Icone from '@/components/base/Icone'
import { usePainel } from '@/lib/dados/painel'
import { categoriasDe } from '@/lib/caixa'
import { hojeISO, reais } from '@/lib/formato'
import type { FormaPagamento, Lancamento, TipoLancamento } from '@/lib/tipos'

const FORMAS: Array<{ id: FormaPagamento; nome: string }> = [
  { id: 'pix', nome: 'Pix' },
  { id: 'dinheiro', nome: 'Dinheiro' },
  { id: 'transferencia', nome: 'Transferência' },
  { id: 'boleto', nome: 'Boleto' },
  { id: 'cartao', nome: 'Cartão' },
]

/**
 * Lançar dinheiro à mão: a conta de luz, a placa na rua, a taxa que o
 * inquilino pagou no balcão.
 *
 * O formulário é curto de propósito — quatro campos obrigatórios. Quem
 * está saindo da planilha lança dez linhas de uma vez; se cada uma pedir
 * uma ficha completa, volta para o Excel na semana seguinte.
 */
export default function FichaLancamento({
  lancamento,
  comoConta = false,
  aoFechar,
}: {
  /** Nulo para um lançamento novo. */
  lancamento: Lancamento | null
  /**
   * Abre já no modo "vai vencer". Quem clica em "Nova conta" dentro da
   * agenda não quer lançar dinheiro que já andou — quer agendar o boleto.
   */
  comoConta?: boolean
  aoFechar: () => void
}) {
  const { dados, tudo, acoes } = usePainel()

  const [r, definir] = useState<Lancamento>(
    () =>
      lancamento ?? {
        id: '',
        tipo: 'saida',
        data: comoConta ? '' : hojeISO(),
        vencimento: comoConta ? hojeISO() : '',
        valor: 0,
        categoria: 'outra-saida',
        descricao: '',
        forma: 'pix',
        imovelId: '',
        pessoaId: '',
        corretorId: '',
        fixo: false,
        observacao: '',
        criadoEm: hojeISO(),
        ativo: true,
      },
  )

  const campo = <C extends keyof Lancamento>(chave: C, valor: Lancamento[C]) =>
    definir((atual) => ({ ...atual, [chave]: valor }))

  /** Sem data, é conta a vencer: ainda não é dinheiro, é promessa. */
  const aVencer = !r.data

  const trocarQuando = (modo: 'andou' | 'vence') =>
    definir((atual) =>
      modo === 'andou'
        ? { ...atual, data: atual.data || atual.vencimento || hojeISO() }
        : { ...atual, vencimento: atual.vencimento || atual.data || hojeISO(), data: '' },
    )

  /** Trocar entrada por saída troca o catálogo: categoria de uma não serve na outra. */
  const trocarTipo = (tipo: TipoLancamento) =>
    definir((atual) => ({
      ...atual,
      tipo,
      categoria: categoriasDe(tipo)[0]?.id ?? '',
    }))

  const categorias = useMemo(() => categoriasDe(r.tipo), [r.tipo])

  const imoveis = useMemo(
    () => [...dados.imoveis].filter((i) => i.ativo).sort((a, b) => a.codigo.localeCompare(b.codigo)),
    [dados.imoveis],
  )
  const pessoas = useMemo(
    () => [...dados.pessoas].filter((p) => p.ativo).sort((a, b) => a.nome.localeCompare(b.nome)),
    [dados.pessoas],
  )

  const impedimento =
    r.valor <= 0
      ? 'Falta o valor.'
      : !r.descricao.trim()
        ? 'Falta dizer o que foi — é o que você vai procurar daqui a seis meses.'
        : aVencer && !r.vencimento
          ? 'Falta o vencimento.'
          : !aVencer && r.data > hojeISO()
            ? 'A data está no futuro. Lançamento é dinheiro que já andou — se ainda vai vencer, use "Vai vencer".'
            : ''

  const salvar = () => {
    if (impedimento) return
    const limpo = { ...r, descricao: r.descricao.trim(), observacao: r.observacao.trim() }
    if (lancamento) acoes.salvarLancamento(limpo)
    else acoes.novoLancamento(limpo)
    aoFechar()
  }

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      titulo={
        lancamento ? (aVencer ? 'Conta a vencer' : 'Lançamento') : aVencer ? 'Nova conta' : 'Novo lançamento'
      }
      linha={
        <>
          <span className={`etiqueta ${r.tipo === 'entrada' ? 'ok' : 'alerta'}`}>
            {aVencer
              ? r.tipo === 'entrada'
                ? 'a receber'
                : 'a pagar'
              : r.tipo === 'entrada'
                ? 'entrou'
                : 'saiu'}
          </span>
          <span>{reais(r.valor)}</span>
          {r.fixo && <span className="etiqueta">todo mês</span>}
        </>
      }
      acoes={
        <>
          {lancamento && aVencer && (
            <button
              type="button"
              className="botao contorno pequeno"
              onClick={() => {
                acoes.baixarConta(lancamento.id)
                aoFechar()
              }}
              data-dica="Marca como paga ou recebida hoje. A conta sai daqui e vira linha do caixa."
            >
              <Icone nome="certo" tamanho={15} />
              {r.tipo === 'entrada' ? 'Recebi' : 'Paguei'}
            </button>
          )}
          {lancamento && !aVencer && lancamento.vencimento && (
            <button
              type="button"
              className="botao limpo pequeno"
              onClick={() => {
                acoes.reabrirConta(lancamento.id)
                aoFechar()
              }}
              data-dica="Desfaz a baixa: a conta volta para a lista do que ainda vai vencer."
            >
              <Icone nome="seta-esquerda" tamanho={15} />
              Desfazer baixa
            </button>
          )}
          {lancamento && (
            <button
              type="button"
              className="botao limpo pequeno"
              onClick={() => {
                acoes.repetirLancamento(lancamento.id)
                aoFechar()
              }}
              data-dica="Cria uma cópia no mês seguinte, no mesmo dia e com o mesmo valor — e nunca no futuro. É como se lança conta fixa sem digitar tudo de novo."
            >
              <Icone nome="agenda" tamanho={15} />
              Repetir no mês seguinte
            </button>
          )}
          {lancamento && (
            <button
              type="button"
              className="botao limpo pequeno perigo-texto"
              onClick={() => {
                acoes.apagarLancamento(lancamento.id)
                aoFechar()
              }}
              data-dica="Tira a linha do caixa. O histórico continua guardado."
            >
              <Icone nome="lixeira" tamanho={15} />
              Apagar
            </button>
          )}
          <button type="button" className="botao limpo" onClick={aoFechar}>
            Fechar
          </button>
          <button type="button" className="botao" onClick={salvar} disabled={!!impedimento}>
            <Icone nome="certo" tamanho={15} />
            {lancamento ? 'Salvar' : aVencer ? 'Agendar' : 'Lançar'}
          </button>
        </>
      }
    >
      <div className="grade-campos">
        <div className="campo">
          <span>O dinheiro</span>
          <div className="pilulas">
            <button
              type="button"
              className={`pilula${r.tipo === 'saida' ? ' ativa' : ''}`}
              onClick={() => trocarTipo('saida')}
            >
              <Icone nome="seta-baixo" tamanho={14} /> {aVencer ? 'A pagar' : 'Saiu'}
            </button>
            <button
              type="button"
              className={`pilula${r.tipo === 'entrada' ? ' ativa' : ''}`}
              onClick={() => trocarTipo('entrada')}
            >
              <Icone nome="seta-cima" tamanho={14} /> {aVencer ? 'A receber' : 'Entrou'}
            </button>
          </div>
        </div>

        <div className="campo">
          <span>Quando</span>
          <div className="pilulas">
            <button
              type="button"
              className={`pilula${!aVencer ? ' ativa' : ''}`}
              onClick={() => trocarQuando('andou')}
            >
              <Icone nome="certo" tamanho={14} /> Já aconteceu
            </button>
            <button
              type="button"
              className={`pilula${aVencer ? ' ativa' : ''}`}
              onClick={() => trocarQuando('vence')}
            >
              <Icone nome="agenda" tamanho={14} /> Vai vencer
            </button>
          </div>
        </div>

        <label className="campo">
          <span>Valor</span>
          <span className="moeda">
            <i>R$</i>
            <input
              type="number"
              min={0}
              step={1}
              value={r.valor || ''}
              onChange={(e) => campo('valor', Number(e.target.value))}
              placeholder="0"
            />
          </span>
        </label>

        {aVencer ? (
          <label className="campo">
            <span>Vence em</span>
            <input
              type="date"
              value={r.vencimento}
              onChange={(e) => campo('vencimento', e.target.value)}
            />
          </label>
        ) : (
          <label className="campo">
            <span>Dia em que o dinheiro andou</span>
            <input
              type="date"
              value={r.data}
              max={hojeISO()}
              onChange={(e) => campo('data', e.target.value)}
            />
          </label>
        )}

        <label className="campo largo">
          <span>O que foi</span>
          <input
            value={r.descricao}
            onChange={(e) => campo('descricao', e.target.value)}
            placeholder={
              r.tipo === 'saida' ? 'Energia da sala, placa do TER-135…' : 'Taxa de cadastro, vistoria…'
            }
          />
        </label>

        <label className="campo">
          <span>Categoria</span>
          <select value={r.categoria} onChange={(e) => campo('categoria', e.target.value)}>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Forma</span>
          <select
            value={r.forma}
            onChange={(e) => campo('forma', e.target.value as FormaPagamento)}
          >
            {FORMAS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Imóvel, se for de um</span>
          <select value={r.imovelId} onChange={(e) => campo('imovelId', e.target.value)}>
            <option value="">Nenhum — é do escritório</option>
            {imoveis.map((i) => (
              <option key={i.id} value={i.id}>
                {i.codigo} · {i.titulo}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Pessoa, se for de alguém</span>
          <select value={r.pessoaId} onChange={(e) => campo('pessoaId', e.target.value)}>
            <option value="">Ninguém</option>
            {pessoas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Corretor, se for de um</span>
          <select value={r.corretorId} onChange={(e) => campo('corretorId', e.target.value)}>
            <option value="">Ninguém</option>
            {tudo.membros
              .filter((m) => m.ativo)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
          </select>
        </label>

        <div className="interruptores largo">
          <label className="interruptor">
            <input
              type="checkbox"
              checked={r.fixo}
              onChange={(e) => campo('fixo', e.target.checked)}
            />
            <span>
              <b>Repete todo mês</b>
              <small>
                Aluguel da sala, internet, contador. A conta fixa aparece marcada na lista e o
                caixa mostra quanto dela já saiu no mês.
              </small>
            </span>
          </label>
        </div>

        <label className="campo largo">
          <span>Observação</span>
          <textarea
            rows={2}
            value={r.observacao}
            onChange={(e) => campo('observacao', e.target.value)}
            placeholder="Número da nota, combinado com o fornecedor, o que mais ajudar depois…"
          />
        </label>
      </div>

      {impedimento && (
        <p className="nota alerta-nota">
          <Icone nome="alerta" tamanho={13} /> {impedimento}
        </p>
      )}
    </Folha>
  )
}
