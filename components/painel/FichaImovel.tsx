'use client'

import { useEffect, useMemo, useState } from 'react'
import Folha from '@/components/base/Folha'
import AbasTela, { useAba } from '@/components/base/AbasTela'
import Icone, { ICONE_TIPO } from '@/components/base/Icone'
import Vazio from '@/components/base/Vazio'
import BotaoWhatsapp from './BotaoWhatsapp'
import { usePainel } from '@/lib/dados/painel'
import { prepararFoto } from '@/lib/imagem'
import { pequena, reservaDe } from '@/lib/fotos'
import {
  data as formatarData,
  diferencaDias,
  hojeISO,
  iniciais,
  plural,
  quando,
  reais,
  telefone as formatarTelefone,
} from '@/lib/formato'
import { diasNoAr, nomePessoa } from '@/lib/consultas'
import type { Imovel, SituacaoImovel } from '@/lib/tipos'

const SITUACOES: Array<{ id: SituacaoImovel; nome: string; explica: string }> = [
  { id: 'disponivel', nome: 'Disponível', explica: 'Aparece no site e pode receber visita.' },
  { id: 'reservado', nome: 'Reservado', explica: 'Sinal pago ou proposta aceita. Some do site.' },
  { id: 'vendido', nome: 'Vendido', explica: 'Negócio fechado. Fica no histórico e na comissão.' },
  { id: 'alugado', nome: 'Alugado', explica: 'Tem contrato de locação em vigor.' },
  { id: 'pausado', nome: 'Pausado', explica: 'Fora do ar por reforma, foto ruim ou pedido do dono.' },
]

const TIPOS = [
  { id: 'casa', nome: 'Casa' },
  { id: 'apartamento', nome: 'Apartamento' },
  { id: 'terreno', nome: 'Terreno' },
  { id: 'comercial', nome: 'Comercial' },
  { id: 'rural', nome: 'Rural / chácara' },
] as const

const CIDADES = ['Juazeiro do Norte', 'Crato', 'Barbalha']

type AbaFicha = 'imovel' | 'fotos' | 'dono' | 'movimento'

export default function FichaImovel({
  imovel,
  aoFechar,
}: {
  imovel: Imovel | null
  aoFechar: () => void
}) {
  const { dados, tudo, acoes, pode, membro } = usePainel()
  const { aba, definir: trocarAba } = useAba<AbaFicha>('imovel')
  const [rascunho, definirRascunho] = useState<Imovel | null>(imovel)
  const [subindo, marcarSubindo] = useState(false)

  useEffect(() => {
    definirRascunho(imovel)
    trocarAba('imovel')
    // trocarAba é estável; depender dele reabriria a aba a cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imovel?.id])

  const visitas = useMemo(
    () =>
      imovel
        ? dados.visitas
            .filter((v) => v.imovelId === imovel.id)
            .sort((a, b) => `${b.data}${b.hora}`.localeCompare(`${a.data}${a.hora}`))
        : [],
    [dados.visitas, imovel],
  )

  const negocios = useMemo(
    () => (imovel ? dados.negocios.filter((n) => n.imovelId === imovel.id) : []),
    [dados.negocios, imovel],
  )

  if (!imovel || !rascunho) return null

  const proprietario = dados.pessoas.find((p) => p.id === imovel.proprietarioId)
  const corretor = tudo.membros.find((m) => m.id === imovel.corretorId)
  const podeEditar = pode('editar-imovel')
  const mudou = JSON.stringify(rascunho) !== JSON.stringify(imovel)

  const campo = <C extends keyof Imovel>(chave: C, valor: Imovel[C]) =>
    definirRascunho({ ...rascunho, [chave]: valor })

  const salvar = () => {
    acoes.salvarImovel(rascunho)
    aoFechar()
  }

  async function adicionarFotos(lista: FileList | null) {
    if (!lista || lista.length === 0) return
    marcarSubindo(true)
    try {
      const novas: string[] = []
      for (const arquivo of Array.from(lista)) {
        // Reduz no navegador: foto de celular de 6 MB não cabe no armazenamento.
        novas.push(await prepararFoto(arquivo, 1400, 3 / 2))
      }
      definirRascunho((atual) => (atual ? { ...atual, fotos: [...atual.fotos, ...novas] } : atual))
    } finally {
      marcarSubindo(false)
    }
  }

  const moverFoto = (de: number, para: number) => {
    if (para < 0 || para >= rascunho.fotos.length) return
    const fotos = [...rascunho.fotos]
    const [tirada] = fotos.splice(de, 1)
    fotos.splice(para, 0, tirada)
    campo('fotos', fotos)
  }

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      largura="larga"
      titulo={rascunho.titulo || 'Imóvel sem título'}
      linha={
        <>
          <span className="etiqueta">{imovel.codigo}</span>
          <span>
            <Icone nome={ICONE_TIPO[imovel.tipo]} tamanho={13} />{' '}
            {imovel.finalidade === 'venda' ? 'Venda' : 'Aluguel'}
          </span>
          <span>
            {imovel.bairro}, {imovel.cidade}
          </span>
          <span>{plural(diasNoAr(imovel), 'dia no ar', 'dias no ar')}</span>
          {imovel.exclusivoAte && diferencaDias(hojeISO(), imovel.exclusivoAte) > 0 && (
            <span
              className="etiqueta info"
              data-dica={`Exclusividade com o proprietário até ${formatarData(imovel.exclusivoAte)}.`}
            >
              exclusivo
            </span>
          )}
        </>
      }
      acoes={
        podeEditar ? (
          <>
            <button type="button" className="botao limpo" onClick={aoFechar}>
              Cancelar
            </button>
            <button type="button" className="botao" onClick={salvar} disabled={!mudou}>
              {mudou ? 'Salvar' : 'Sem mudanças'}
            </button>
          </>
        ) : (
          <button type="button" className="botao contorno" onClick={aoFechar}>
            Fechar
          </button>
        )
      }
    >
      <AbasTela
        abas={[
          { id: 'imovel', nome: 'Imóvel', icone: 'casa' },
          { id: 'fotos', nome: 'Fotos', icone: 'foto', conta: rascunho.fotos.length },
          { id: 'dono', nome: 'Proprietário', icone: 'pessoa' },
          { id: 'movimento', nome: 'Movimento', icone: 'agenda', conta: visitas.length + negocios.length },
        ]}
        atual={aba}
        aoTrocar={trocarAba}
      />

      {/* ============================ imóvel ============================ */}
      {aba === 'imovel' && (
        <>
          <div className="grade-campos">
            <label className="campo largo">
              <span>Título do anúncio</span>
              <input
                value={rascunho.titulo}
                onChange={(e) => campo('titulo', e.target.value)}
                disabled={!podeEditar}
                placeholder="Casa de esquina com varanda na Lagoa Seca"
              />
            </label>

            <label className="campo">
              <span>Tipo</span>
              <select
                value={rascunho.tipo}
                onChange={(e) => campo('tipo', e.target.value as Imovel['tipo'])}
                disabled={!podeEditar}
              >
                {TIPOS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="campo">
              <span>Finalidade</span>
              <select
                value={rascunho.finalidade}
                onChange={(e) => campo('finalidade', e.target.value as Imovel['finalidade'])}
                disabled={!podeEditar}
              >
                <option value="venda">Venda</option>
                <option value="aluguel">Aluguel</option>
              </select>
            </label>

            <label className="campo">
              <span>
                Situação
                <i
                  className="pista"
                  data-dica={SITUACOES.find((s) => s.id === rascunho.situacao)?.explica}
                  tabIndex={0}
                >
                  <Icone nome="info" tamanho={13} />
                </i>
              </span>
              <select
                value={rascunho.situacao}
                onChange={(e) => campo('situacao', e.target.value as SituacaoImovel)}
                disabled={!podeEditar}
              >
                {SITUACOES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="campo">
              <span>{rascunho.finalidade === 'venda' ? 'Preço de venda' : 'Aluguel mensal'}</span>
              <input
                type="number"
                value={rascunho.preco || ''}
                onChange={(e) => campo('preco', Number(e.target.value))}
                disabled={!podeEditar}
                placeholder="0"
              />
            </label>

            <label className="campo">
              <span>Condomínio</span>
              <input
                type="number"
                value={rascunho.condominio || ''}
                onChange={(e) => campo('condominio', Number(e.target.value))}
                disabled={!podeEditar}
                placeholder="0"
              />
            </label>

            <label className="campo">
              <span>IPTU no ano</span>
              <input
                type="number"
                value={rascunho.iptu || ''}
                onChange={(e) => campo('iptu', Number(e.target.value))}
                disabled={!podeEditar}
                placeholder="0"
              />
            </label>
          </div>

          <p className="separador">O que o imóvel tem</p>
          <div className="grade-campos">
            {(
              [
                ['quartos', 'Quartos'],
                ['suites', 'Suítes'],
                ['banheiros', 'Banheiros'],
                ['vagas', 'Vagas'],
                ['area', 'Área construída (m²)'],
                ['areaTerreno', 'Terreno (m²)'],
              ] as const
            ).map(([chave, nome]) => (
              <label key={chave} className="campo">
                <span>{nome}</span>
                <input
                  type="number"
                  value={rascunho[chave] || ''}
                  onChange={(e) => campo(chave, Number(e.target.value))}
                  disabled={!podeEditar}
                  placeholder="0"
                />
              </label>
            ))}
          </div>

          <p className="separador">Onde fica</p>
          <div className="grade-campos">
            <label className="campo">
              <span>Cidade</span>
              <select
                value={rascunho.cidade}
                onChange={(e) => campo('cidade', e.target.value)}
                disabled={!podeEditar}
              >
                {CIDADES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Bairro</span>
              <input
                value={rascunho.bairro}
                onChange={(e) => campo('bairro', e.target.value)}
                disabled={!podeEditar}
              />
            </label>
            <label className="campo largo">
              <span>
                Endereço
                <i
                  className="pista"
                  data-dica="O número exato não aparece no site público: quem vê só o bairro e o alfinete no mapa."
                  tabIndex={0}
                >
                  <Icone nome="info" tamanho={13} />
                </i>
              </span>
              <input
                value={rascunho.endereco}
                onChange={(e) => campo('endereco', e.target.value)}
                disabled={!podeEditar}
              />
            </label>
            <label className="campo">
              <span>Latitude</span>
              <input
                type="number"
                step="0.0001"
                value={rascunho.lat}
                onChange={(e) => campo('lat', Number(e.target.value))}
                disabled={!podeEditar}
              />
            </label>
            <label className="campo">
              <span>Longitude</span>
              <input
                type="number"
                step="0.0001"
                value={rascunho.lng}
                onChange={(e) => campo('lng', Number(e.target.value))}
                disabled={!podeEditar}
              />
            </label>
          </div>

          <p className="separador">Descrição e destaques</p>
          <label className="campo">
            <span>Descrição</span>
            <textarea
              value={rascunho.descricao}
              onChange={(e) => campo('descricao', e.target.value)}
              disabled={!podeEditar}
              rows={4}
              placeholder="O que faz esta casa ser diferente das outras da mesma rua."
            />
          </label>

          <label className="campo" style={{ marginTop: 'var(--e-4)' }}>
            <span>Destaques, um por linha</span>
            <textarea
              value={rascunho.destaques.join('\n')}
              onChange={(e) => campo('destaques', e.target.value.split('\n').filter(Boolean))}
              disabled={!podeEditar}
              rows={4}
              placeholder={'4 suítes\nVaranda para o poente\nPoço artesiano'}
            />
            <small className="ajuda">Aparecem como etiquetas na ficha do site.</small>
          </label>

          <p className="separador">Responsável</p>
          <div className="grade-campos">
            <label className="campo">
              <span>Corretor</span>
              <select
                value={rascunho.corretorId}
                onChange={(e) => campo('corretorId', e.target.value)}
                disabled={!podeEditar || membro?.nivel === 'corretor'}
              >
                <option value="">Sem responsável</option>
                {tudo.membros
                  .filter((m) => m.nivel !== 'atendimento' && m.ativo)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
              </select>
              {membro?.nivel === 'corretor' && (
                <small className="ajuda">Só o dono troca o corretor responsável.</small>
              )}
            </label>

            <label className="campo">
              <span>Proprietário</span>
              <select
                value={rascunho.proprietarioId}
                onChange={(e) => campo('proprietarioId', e.target.value)}
                disabled={!podeEditar}
              >
                <option value="">Não informado</option>
                {dados.pessoas
                  .filter((p) => p.ativo && p.papeis.includes('proprietario'))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
              </select>
            </label>

            <label className="campo">
              <span>Exclusividade até</span>
              <input
                type="date"
                value={rascunho.exclusivoAte ?? ''}
                onChange={(e) => campo('exclusivoAte', e.target.value || null)}
                disabled={!podeEditar}
              />
            </label>
          </div>

          <div className="interruptores">
            <label className="interruptor">
              <input
                type="checkbox"
                checked={rascunho.destaque}
                onChange={(e) => campo('destaque', e.target.checked)}
                disabled={!podeEditar}
              />
              <span>
                <b>Destaque no site</b>
                <small>Entra no rodízio de fotos grandes da página inicial.</small>
              </span>
            </label>
          </div>

          {podeEditar && imovel.ativo && (
            <button
              type="button"
              className="botao limpo pequeno perigo-texto"
              onClick={() => {
                acoes.arquivarImovel(imovel.id)
                aoFechar()
              }}
            >
              <Icone nome="lixeira" tamanho={15} />
              Arquivar este imóvel
              <i
                className="pista"
                data-dica="Arquivar não apaga: o imóvel some das listas, mas as visitas, propostas e comissões dele continuam no histórico."
                tabIndex={0}
              >
                <Icone nome="info" tamanho={13} />
              </i>
            </button>
          )}
        </>
      )}

      {/* ============================ fotos ============================ */}
      {aba === 'fotos' && (
        <>
          {podeEditar && (
            <label className="area-upload">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => adicionarFotos(e.target.files)}
                className="esconder"
              />
              <Icone nome="foto" tamanho={22} />
              <b>{subindo ? 'Preparando as fotos…' : 'Escolher fotos do computador'}</b>
              <small>
                A foto é reduzida aqui mesmo, no navegador, antes de ser guardada. Foto de celular
                de 6 MB não cabe inteira.
              </small>
            </label>
          )}

          {rascunho.fotos.length === 0 ? (
            <Vazio
              icone="foto"
              titulo="Sem foto nenhuma"
              linha="Imóvel sem foto quase não recebe visita. É a primeira coisa a resolver."
            />
          ) : (
            <ul className="grade-fotos">
              {rascunho.fotos.map((foto, i) => (
                <li key={`${foto.slice(-24)}-${i}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pequena(foto)}
                    loading="lazy"
                    alt={`Foto ${i + 1} de ${rascunho.titulo}`}
                    onError={(e) => {
                      e.currentTarget.src = reservaDe(rascunho.id + i)
                    }}
                  />
                  {i === 0 && <span className="etiqueta destaque foto-capa">capa</span>}
                  {podeEditar && (
                    <div className="foto-acoes">
                      <button
                        type="button"
                        onClick={() => moverFoto(i, i - 1)}
                        disabled={i === 0}
                        data-dica="Mover para trás"
                      >
                        <Icone nome="seta-esquerda" tamanho={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moverFoto(i, i + 1)}
                        disabled={i === rascunho.fotos.length - 1}
                        data-dica="Mover para a frente"
                      >
                        <Icone nome="seta-direita" tamanho={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          campo(
                            'fotos',
                            rascunho.fotos.filter((_, n) => n !== i),
                          )
                        }
                        data-dica="Tirar esta foto"
                        data-lado="direita"
                      >
                        <Icone nome="lixeira" tamanho={14} />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {/* ========================== proprietário ========================== */}
      {aba === 'dono' && (
        <>
          {!proprietario ? (
            <Vazio
              icone="pessoa"
              titulo="Sem proprietário cadastrado"
              linha="Sem ele não dá para avisar de visita nem fazer repasse. Escolha na aba Imóvel."
            />
          ) : (
            <>
              <div className="pessoa-cabeca">
                <span className="bolha grande" style={{ background: 'var(--marca)' }}>
                  {iniciais(proprietario.nome)}
                </span>
                <div>
                  <h3>{proprietario.nome}</h3>
                  <p className="ajuda">
                    {proprietario.cidade} · cliente desde {formatarData(proprietario.criadoEm)}
                  </p>
                </div>
              </div>

              <ul className="contatos">
                <li>
                  <Icone nome="telefone" tamanho={15} />
                  {formatarTelefone(proprietario.telefone)}
                </li>
                {proprietario.telefone2 && (
                  <li>
                    <Icone nome="telefone" tamanho={15} />
                    {formatarTelefone(proprietario.telefone2)} <small>(segundo número)</small>
                  </li>
                )}
                <li>
                  <Icone nome="email" tamanho={15} />
                  {proprietario.email}
                </li>
              </ul>

              {proprietario.observacao && <p className="observacao">{proprietario.observacao}</p>}

              <div className="botoes-linha">
                <BotaoWhatsapp
                  pessoa={proprietario}
                  mensagem="proprietario-parado"
                  rotulo="Conversar sobre o preço"
                  campos={{ imovel: imovel.codigo, dias: diasNoAr(imovel) }}
                />
                {visitas.filter((v) => v.data >= hojeISO()).slice(0, 1).map((v) => (
                  <BotaoWhatsapp
                    key={v.id}
                    pessoa={proprietario}
                    mensagem="proprietario-visita"
                    rotulo="Avisar da próxima visita"
                    campos={{
                      imovel: imovel.codigo,
                      data: formatarData(v.data),
                      hora: v.hora,
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* =========================== movimento =========================== */}
      {aba === 'movimento' && (
        <>
          <p className="separador">Visitas</p>
          {visitas.length === 0 ? (
            <Vazio
              icone="agenda"
              titulo="Nenhuma visita ainda"
              linha={`No ar há ${diasNoAr(imovel)} dias.`}
            />
          ) : (
            <ul className="linhas sem-moldura">
              {visitas.slice(0, 8).map((visita) => (
                <li key={visita.id} className="linha">
                  <span className="hora-caixa">
                    <b>{visita.hora}</b>
                    <small>{quando(visita.data)}</small>
                  </span>
                  <span className="linha-corpo">
                    <span className="linha-titulo">{nomePessoa(dados, visita.pessoaId)}</span>
                    <span className="linha-apoio">
                      <span>{formatarData(visita.data)}</span>
                      <span>{visita.canal}</span>
                    </span>
                  </span>
                  <span className="linha-fim">
                    <span className="etiqueta">{visita.status}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {pode('gerir-negocio') && (
            <>
              <p className="separador">Negócios</p>
              {negocios.length === 0 ? (
                <Vazio icone="funil" titulo="Nenhum negócio aberto neste imóvel" />
              ) : (
                <ul className="linhas sem-moldura">
                  {negocios.map((negocio) => (
                    <li key={negocio.id} className="linha">
                      <span className="linha-corpo">
                        <span className="linha-titulo">{nomePessoa(dados, negocio.pessoaId)}</span>
                        <span className="linha-apoio">
                          <span>aberto em {formatarData(negocio.abertoEm)}</span>
                          {negocio.motivoPerda && <span>{negocio.motivoPerda}</span>}
                        </span>
                      </span>
                      <span className="linha-fim">
                        {negocio.valorProposta > 0 && (
                          <span className="linha-valor">{reais(negocio.valorProposta)}</span>
                        )}
                        <span
                          className={`etiqueta ${
                            negocio.etapa === 'fechado'
                              ? 'ok'
                              : negocio.etapa === 'perdido'
                                ? 'erro'
                                : 'info'
                          }`}
                        >
                          {negocio.etapa}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {corretor && (
            <p className="nota">
              Responsável: {corretor.nome}. {imovel.visualizacoes.toLocaleString('pt-BR')}{' '}
              visualizações no site desde o cadastro.
            </p>
          )}
        </>
      )}
    </Folha>
  )
}
