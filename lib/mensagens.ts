/**
 * O catálogo de mensagens do WhatsApp.
 *
 * Nenhuma tela escreve mensagem à mão. Toda frase pronta mora aqui, com
 * id, grupo, onde aparece e os campos que ela aceita — e o dono edita o
 * texto pelo painel, em Aparência.
 *
 * O sistema NUNCA envia nada: ele abre o WhatsApp com o texto digitado e
 * a pessoa decide mandar. É o que evita mensagem saindo sozinha em nome
 * da corretora.
 */

import { paraWhatsapp } from './formato'

export type GrupoMensagem = 'visita' | 'negocio' | 'locacao' | 'proprietario'

export type Mensagem = {
  id: string
  grupo: GrupoMensagem
  /** O que o botão diz. */
  nome: string
  /** Onde ela aparece, para o dono se achar na tela de Aparência. */
  onde: string
  /** Campos que o texto aceita, para a tela de Aparência avisar. */
  campos: string[]
  texto: string
}

export const MENSAGENS: Mensagem[] = [
  {
    id: 'visita-confirmar',
    grupo: 'visita',
    nome: 'Confirmar visita',
    onde: 'Visitas · cada linha da agenda',
    campos: ['nome', 'imovel', 'data', 'hora', 'corretor', 'corretora'],
    texto:
      'Olá, {nome}! Aqui é da {corretora}. Confirmando a sua visita ao imóvel {imovel} em {data}, às {hora}. Quem vai te receber é {corretor}. Está de pé?',
  },
  {
    id: 'visita-lembrete',
    grupo: 'visita',
    nome: 'Lembrar na véspera',
    onde: 'Visitas · visitas de amanhã',
    campos: ['nome', 'imovel', 'hora', 'endereco'],
    texto:
      'Oi, {nome}! Passando para lembrar da visita de amanhã às {hora}, no {imovel}. O endereço é {endereco}. Qualquer coisa é só chamar por aqui.',
  },
  {
    id: 'visita-remarcar',
    grupo: 'visita',
    nome: 'Remarcar',
    onde: 'Visitas · linha cancelada ou com falta',
    campos: ['nome', 'imovel'],
    texto:
      'Oi, {nome}! Não conseguimos fazer a visita ao {imovel}. Quer que eu veja outro horário esta semana?',
  },
  {
    id: 'visita-depois',
    grupo: 'visita',
    nome: 'Depois da visita',
    onde: 'Visitas · visitas realizadas',
    campos: ['nome', 'imovel'],
    texto:
      'Oi, {nome}! O que você achou do {imovel}? Se quiser, separo outros dois parecidos para você ver no mesmo dia.',
  },
  {
    id: 'negocio-proposta',
    grupo: 'negocio',
    nome: 'Levar a proposta',
    onde: 'Negócios · ficha do negócio',
    campos: ['nome', 'imovel', 'valor'],
    texto:
      'Olá, {nome}! Chegou uma proposta de {valor} para o {imovel}. Posso te ligar hoje para conversarmos?',
  },
  {
    id: 'negocio-documentos',
    grupo: 'negocio',
    nome: 'Pedir documentos',
    onde: 'Negócios · etapa de documentação',
    campos: ['nome', 'imovel'],
    texto:
      'Oi, {nome}! Para seguir com o {imovel}, preciso de RG, CPF, comprovante de renda dos últimos três meses e comprovante de residência. Pode mandar por aqui mesmo.',
  },
  {
    id: 'negocio-parado',
    grupo: 'negocio',
    nome: 'Retomar contato',
    onde: 'Negócios · negócio parado há mais de 15 dias',
    campos: ['nome', 'imovel'],
    texto: 'Oi, {nome}! Tudo certo? O {imovel} ainda está disponível. Seguimos?',
  },
  {
    id: 'locacao-vencimento',
    grupo: 'locacao',
    nome: 'Lembrar vencimento',
    onde: 'Locação · carnê do inquilino',
    campos: ['nome', 'competencia', 'valor', 'vencimento'],
    texto:
      'Olá, {nome}! O aluguel de {competencia}, no valor de {valor}, vence em {vencimento}. Qualquer dúvida estou por aqui.',
  },
  {
    id: 'locacao-atraso',
    grupo: 'locacao',
    nome: 'Cobrar atraso',
    onde: 'Locação e Financeiro · parcela atrasada',
    campos: ['nome', 'competencia', 'valor', 'vencimento'],
    texto:
      'Olá, {nome}! O aluguel de {competencia}, de {valor}, venceu em {vencimento} e ainda não consta aqui. Já foi pago? Se precisar de outro boleto é só avisar.',
  },
  {
    id: 'locacao-reajuste',
    grupo: 'locacao',
    nome: 'Avisar reajuste',
    onde: 'Locação · contrato com reajuste no mês',
    campos: ['nome', 'imovel', 'valor', 'indice'],
    texto:
      'Olá, {nome}! O contrato do {imovel} completa um ano e o aluguel passa a ser {valor}, pelo {indice}. O novo boleto já sai com esse valor.',
  },
  {
    id: 'proprietario-repasse',
    grupo: 'proprietario',
    nome: 'Avisar repasse',
    onde: 'Financeiro · repasses do mês',
    campos: ['nome', 'competencia', 'valor', 'imovel'],
    texto:
      'Olá, {nome}! O repasse do aluguel do {imovel}, referente a {competencia}, foi feito hoje: {valor}, já com a taxa descontada.',
  },
  {
    id: 'proprietario-visita',
    grupo: 'proprietario',
    nome: 'Avisar visita ao proprietário',
    onde: 'Imóveis · aba do proprietário',
    campos: ['nome', 'imovel', 'data', 'hora'],
    texto:
      'Olá, {nome}! Marcamos uma visita ao seu imóvel {imovel} para {data}, às {hora}. Precisa avisar alguém ou a chave está conosco?',
  },
  {
    id: 'proprietario-parado',
    grupo: 'proprietario',
    nome: 'Conversar sobre preço',
    onde: 'Imóveis · imóvel parado',
    campos: ['nome', 'imovel', 'dias'],
    texto:
      'Olá, {nome}! O {imovel} está anunciado há {dias} dias e ainda não teve visita. Podemos conversar sobre o valor ou refazer as fotos?',
  },
]

export const NOME_GRUPO: Record<GrupoMensagem, string> = {
  visita: 'Visita',
  negocio: 'Venda',
  locacao: 'Aluguel',
  proprietario: 'Proprietário',
}

/** Troca {campo} pelo valor. Campo que falta vira string vazia, nunca "undefined". */
export function montarMensagem(texto: string, campos: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (_, campo: string) => String(campos[campo] ?? ''))
}

/**
 * O link do WhatsApp com o texto já digitado.
 * Quem aperta "enviar" é a pessoa, no aparelho dela.
 */
export function linkWhatsapp(telefone: string, texto: string): string {
  return `https://wa.me/${paraWhatsapp(telefone)}?text=${encodeURIComponent(texto)}`
}

export function mensagemPorId(id: string, personalizadas: Record<string, string> = {}): string {
  return personalizadas[id] ?? MENSAGENS.find((m) => m.id === id)?.texto ?? ''
}
