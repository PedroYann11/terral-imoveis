import type { Aparencia } from '@/lib/tipos'

/**
 * Tudo aqui é editável pelo painel, em "Aparência". É a prova de que o
 * cliente toca o próprio negócio sem pedir nada à Livo.
 */
export const APARENCIA: Aparencia = {
  nomeFantasia: 'Terral Imóveis',
  creci: 'CRECI-CE J-2.418',

  cores: { marca: '#1C3D54', destaque: '#C2683C' },

  heroiTitulo: 'A casa certa no Cariri começa por uma visita.',
  heroiLinha:
    'Venda e aluguel em Juazeiro do Norte, Crato e Barbalha. Você escolhe o imóvel, a gente abre a porta.',
  sobre:
    'Dez anos abrindo porta no Cariri. Trabalhamos com venda, aluguel e administração de imóveis nas três cidades, com contrato registrado e repasse em dia.',

  telefone: '(88) 3572-4180',
  whatsapp: '(88) 9 9412-7705',
  whatsapp2: '(88) 9 9523-9061',
  email: 'contato@exemplo.invalid',
  endereco: 'Av. Padre Cícero, 1.840 — São José, Juazeiro do Norte — CE',

  instagram: 'terralimoveis',
  facebook: 'terralimoveis',

  horarios: [
    { dia: 0, aberto: false, inicio: '08:00', fim: '12:00' },
    { dia: 1, aberto: true, inicio: '08:00', fim: '18:00' },
    { dia: 2, aberto: true, inicio: '08:00', fim: '18:00' },
    { dia: 3, aberto: true, inicio: '08:00', fim: '18:00' },
    { dia: 4, aberto: true, inicio: '08:00', fim: '18:00' },
    { dia: 5, aberto: true, inicio: '08:00', fim: '17:00' },
    { dia: 6, aberto: true, inicio: '08:00', fim: '12:00' },
  ],

  depoimentos: [
    {
      id: 'd-1',
      nome: 'Marina A.',
      cidade: 'Juazeiro do Norte',
      texto:
        'Vi a casa num sábado de manhã e assinei na quarta. A corretora levou a chave do imóvel seguinte na mesma visita, caso eu não gostasse do primeiro.',
      publicado: true,
    },
    {
      id: 'd-2',
      nome: 'Rogério B.',
      cidade: 'Crato',
      texto:
        'Alugo pela Terral há três anos. O repasse cai todo dia 12, sem eu precisar cobrar. É só isso que eu quero de uma administradora.',
      publicado: true,
    },
    {
      id: 'd-3',
      nome: 'Cleide N.',
      cidade: 'Barbalha',
      texto:
        'Marquei a visita pelo site, às dez da noite. No dia seguinte já estava confirmada no WhatsApp com o nome do corretor.',
      publicado: true,
    },
    {
      id: 'd-4',
      nome: 'Antônio S.',
      cidade: 'Juazeiro do Norte',
      texto: 'Venderam a chácara em cinco semanas. Eu tinha anúncio parado em portal havia um ano.',
      publicado: false,
    },
  ],

  taxaAdministracaoPadrao: 10,
  diaRepasse: 20,
  comissaoVendaPadrao: 6,
  divisaoCorretorPadrao: 40,
  mensagens: {},
  intervaloVisita: 60,
  bloqueios: [],
}
