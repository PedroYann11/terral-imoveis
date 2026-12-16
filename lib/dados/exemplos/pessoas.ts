import { hojeISO, somarDias } from '@/lib/formato'
import type { PapelPessoa, Pessoa } from '@/lib/tipos'

/**
 * Proprietários, interessados e inquilinos — todos inventados.
 *
 * Regra do repositório: nenhum dado de pessoa real entra em arquivo
 * versionado. CPF começa em 000 (faixa que não existe), telefone usa o
 * prefixo 9 91xx e todo e-mail é `@exemplo.invalid`, domínio reservado
 * pela IANA justamente para isso.
 */

const HOJE = hojeISO()

type Entrada = {
  id: string
  nome: string
  tel: string
  tel2?: string
  papeis: PapelPessoa[]
  cidade: string
  corretor?: string
  origem?: Pessoa['origem']
  obs?: string
  dias: number
}

function pessoa(e: Entrada, indice: number): Pessoa {
  const apelido = e.nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/\s+/)
    .slice(0, 2)
    .join('.')
  return {
    id: e.id,
    nome: e.nome,
    telefone: e.tel,
    telefone2: e.tel2 ?? '',
    email: `${apelido}@exemplo.invalid`,
    documento: `000.${String(100 + indice).padStart(3, '0')}.${String(200 + indice * 3).padStart(3, '0')}-0${indice % 10}`,
    papeis: e.papeis,
    cidade: e.cidade,
    observacao: e.obs ?? '',
    corretorId: e.corretor ?? '',
    origem: e.origem ?? 'balcao',
    criadoEm: somarDias(HOJE, -e.dias),
    ativo: true,
  }
}

const ENTRADAS: Entrada[] = [
  /* ---------------- proprietários ---------------- */
  { id: 'prop-01', nome: 'Austregésilo Pontes', tel: '(88) 9 9140-1001', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', dias: 420, obs: 'Mora em Fortaleza. Só atende depois das 18h.' },
  { id: 'prop-02', nome: 'Lindalva Siebra', tel: '(88) 9 9140-1002', tel2: '(85) 9 9140-2002', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-dono', dias: 300 },
  { id: 'prop-03', nome: 'Hermenegildo Rocha', tel: '(88) 9 9140-1003', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', dias: 510, obs: 'Tem dois imóveis na carteira.' },
  { id: 'prop-04', nome: 'Terezinha Olegário', tel: '(88) 9 9140-1004', papeis: ['proprietario'], cidade: 'Barbalha', corretor: 'm-nivaldo', dias: 365 },
  { id: 'prop-05', nome: 'Genivaldo Brito', tel: '(88) 9 9140-1005', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-elenir', dias: 190 },
  { id: 'prop-06', nome: 'Marluce Tavares', tel: '(88) 9 9140-1006', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', dias: 280 },
  { id: 'prop-07', nome: 'Ubirajara Lemos', tel: '(88) 9 9140-1007', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-elenir', dias: 150 },
  { id: 'prop-08', nome: 'Noêmia Carvalho', tel: '(88) 9 9140-1008', tel2: '(88) 9 9140-2008', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', dias: 480 },
  { id: 'prop-09', nome: 'Raimundo Nonato Alencar', tel: '(88) 9 9140-1009', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', dias: 220, obs: 'Prefere tratar pelo filho, Edmilson.' },
  { id: 'prop-10', nome: 'Construtora Serra Azul', tel: '(88) 9 9140-1010', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-dono', dias: 600, obs: 'Pessoa jurídica. Falar com o engenheiro responsável.' },
  { id: 'prop-11', nome: 'Creuza Pinheiro', tel: '(88) 9 9140-1011', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', dias: 340 },
  { id: 'prop-12', nome: 'Aldenor Figueiredo', tel: '(88) 9 9140-1012', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', dias: 410 },
  { id: 'prop-13', nome: 'Hildete Macedo', tel: '(88) 9 9140-1013', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-dayane', dias: 260 },
  { id: 'prop-14', nome: 'Deocleciano Furtado', tel: '(88) 9 9140-1014', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-dono', dias: 120 },
  { id: 'prop-15', nome: 'Zuleide Barroso', tel: '(88) 9 9140-1015', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-elenir', dias: 390, obs: 'Dois imóveis: um à venda, um alugado.' },
  { id: 'prop-16', nome: 'Petrônio Gadelha', tel: '(88) 9 9140-1016', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-dayane', dias: 230 },
  { id: 'prop-17', nome: 'Benedita Araripe', tel: '(88) 9 9140-1017', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-nivaldo', dias: 520 },
  { id: 'prop-18', nome: 'Jurandir Sobreira', tel: '(88) 9 9140-1018', papeis: ['proprietario'], cidade: 'Barbalha', corretor: 'm-dono', dias: 290 },
  { id: 'prop-19', nome: 'Walquíria Pessoa', tel: '(88) 9 9140-1019', papeis: ['proprietario'], cidade: 'Barbalha', corretor: 'm-elenir', dias: 210 },
  { id: 'prop-20', nome: 'Expedito Monteiro', tel: '(88) 9 9140-1020', tel2: '(88) 9 9140-2020', papeis: ['proprietario'], cidade: 'Barbalha', corretor: 'm-dono', dias: 450 },
  { id: 'prop-21', nome: 'Ivanilda Costa', tel: '(88) 9 9140-1021', papeis: ['proprietario'], cidade: 'Barbalha', corretor: 'm-dayane', dias: 180 },
  { id: 'prop-22', nome: 'Francisco Cícero Belém', tel: '(88) 9 9140-1022', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-dayane', dias: 440 },
  { id: 'prop-23', nome: 'Severina do Carmo', tel: '(88) 9 9140-1023', papeis: ['proprietario'], cidade: 'Barbalha', corretor: 'm-elenir', dias: 470 },
  { id: 'prop-24', nome: 'Edifício Cariri Empreendimentos', tel: '(88) 9 9140-1024', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-dono', dias: 560, obs: 'Pessoa jurídica. Dois imóveis comerciais.' },
  { id: 'prop-25', nome: 'Hermano Tavares', tel: '(88) 9 9140-1025', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', dias: 350 },
  { id: 'prop-26', nome: 'Luzanira Freitas', tel: '(88) 9 9140-1026', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', dias: 320 },
  { id: 'prop-27', nome: 'Odilon Bezerra', tel: '(88) 9 9140-1027', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-elenir', dias: 95 },
  { id: 'prop-28', nome: 'Maria do Socorro Lima', tel: '(88) 9 9140-1028', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-dono', dias: 140 },
  { id: 'prop-29', nome: 'Gumercindo Paz', tel: '(88) 9 9140-1029', papeis: ['proprietario'], cidade: 'Juazeiro do Norte', corretor: 'm-elenir', dias: 380 },
  { id: 'prop-30', nome: 'Railda Nogueira', tel: '(88) 9 9140-1030', papeis: ['proprietario'], cidade: 'Crato', corretor: 'm-nivaldo', dias: 400 },

  /* ---------------- inquilinos ---------------- */
  { id: 'inq-01', nome: 'Juliana Peixoto', tel: '(88) 9 9330-7712', papeis: ['inquilino'], cidade: 'Crato', corretor: 'm-dayane', origem: 'site', dias: 385, obs: 'Tem um cachorro de porte médio, acordado com o proprietário.' },
  { id: 'inq-02', nome: 'Wagner Torres', tel: '(88) 9 9007-5521', papeis: ['inquilino'], cidade: 'Barbalha', corretor: 'm-elenir', origem: 'portal', dias: 410 },
  { id: 'inq-03', nome: 'Clínica Vida Plena', tel: '(88) 9 9007-5522', papeis: ['inquilino'], cidade: 'Juazeiro do Norte', corretor: 'm-dono', origem: 'indicacao', dias: 360, obs: 'Pessoa jurídica. Contrato de cinco anos.' },
  { id: 'inq-04', nome: 'Cleonice Matias', tel: '(88) 9 9007-5523', papeis: ['inquilino'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', origem: 'placa', dias: 295 },
  { id: 'inq-05', nome: 'Dr. Lucimar Andrade', tel: '(88) 9 9007-5524', tel2: '(85) 9 9007-6524', papeis: ['inquilino'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', origem: 'indicacao', dias: 275, obs: 'Médico, passa a semana na cidade.' },
  { id: 'inq-06', nome: 'Tarcísio Guimarães', tel: '(88) 9 9007-5525', papeis: ['inquilino'], cidade: 'Juazeiro do Norte', corretor: 'm-elenir', origem: 'site', dias: 235, obs: 'Estudante. Fiador é o pai, em Iguatu.' },
  { id: 'inq-07', nome: 'Gorete Sampaio', tel: '(88) 9 9007-5526', papeis: ['inquilino'], cidade: 'Crato', corretor: 'm-nivaldo', origem: 'whatsapp', dias: 325, obs: 'Atrasa com frequência. Já recebeu dois avisos.' },
  { id: 'inq-08', nome: 'Edvaldo Correia', tel: '(88) 9 9007-5527', papeis: ['inquilino'], cidade: 'Crato', corretor: 'm-dayane', origem: 'balcao', dias: 205 },

  /* ---------------- interessados ---------------- */
  { id: 'int-01', nome: 'Marina Alencar', tel: '(88) 9 9271-7158', tel2: '(88) 9 9271-8158', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', origem: 'site', dias: 34, obs: 'Decide junto com o marido. Quer financiar pela Caixa.' },
  { id: 'int-02', nome: 'Rogério Belmiro', tel: '(88) 9 9812-4407', papeis: ['interessado'], cidade: 'Crato', corretor: 'm-dono', origem: 'indicacao', dias: 52, obs: 'Investidor. Procura imóvel para alugar depois.' },
  { id: 'int-03', nome: 'Cleide Nogueira', tel: '(88) 9 9145-2290', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', origem: 'site', dias: 12 },
  { id: 'int-04', nome: 'Antônio Sávio', tel: '(88) 9 8802-3311', papeis: ['interessado'], cidade: 'Barbalha', corretor: 'm-nivaldo', origem: 'placa', dias: 78 },
  { id: 'int-05', nome: 'Fabiana Duarte', tel: '(88) 9 9654-1188', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-elenir', origem: 'whatsapp', dias: 21 },
  { id: 'int-06', nome: 'Elias Moura', tel: '(88) 9 9421-3050', papeis: ['interessado'], cidade: 'Crato', corretor: 'm-dayane', origem: 'portal', dias: 64 },
  { id: 'int-07', nome: 'Vanderlei Pires', tel: '(88) 9 9421-3051', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', origem: 'site', dias: 8, obs: 'Veio da campanha do Instagram.' },
  { id: 'int-08', nome: 'Sueli Barbosa', tel: '(88) 9 9421-3052', papeis: ['interessado'], cidade: 'Barbalha', corretor: 'm-elenir', origem: 'balcao', dias: 41 },
  { id: 'int-09', nome: 'Mariana Teles', tel: '(88) 9 9421-3053', papeis: ['interessado'], cidade: 'Crato', corretor: 'm-dayane', origem: 'site', dias: 5 },
  { id: 'int-10', nome: 'Jonas Rolim', tel: '(88) 9 9421-3054', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-dono', origem: 'indicacao', dias: 97, obs: 'Comprou com a gente em 2024. Procurando o segundo.' },
  { id: 'int-11', nome: 'Patrícia Nunes', tel: '(88) 9 9421-3055', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', origem: 'site', dias: 3 },
  { id: 'int-12', nome: 'Reginaldo Viana', tel: '(88) 9 9421-3056', papeis: ['interessado'], cidade: 'Crato', corretor: 'm-elenir', origem: 'whatsapp', dias: 29 },
  { id: 'int-13', nome: 'Célia Monteiro', tel: '(88) 9 9421-3057', papeis: ['interessado'], cidade: 'Barbalha', corretor: 'm-dayane', origem: 'portal', dias: 16 },
  { id: 'int-14', nome: 'Heitor Gurgel', tel: '(88) 9 9421-3058', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-dono', origem: 'site', dias: 110 },
  { id: 'int-15', nome: 'Rosimeire Lacerda', tel: '(88) 9 9421-3059', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', origem: 'placa', dias: 45 },
  { id: 'int-16', nome: 'Sebastião Tomaz', tel: '(88) 9 9421-3060', papeis: ['interessado'], cidade: 'Crato', corretor: 'm-dayane', origem: 'balcao', dias: 2 },
  { id: 'int-17', nome: 'Luciana Prado', tel: '(88) 9 9421-3061', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-elenir', origem: 'site', dias: 1 },
  { id: 'int-18', nome: 'Domingos Sávio Lins', tel: '(88) 9 9421-3062', papeis: ['interessado'], cidade: 'Barbalha', corretor: 'm-dono', origem: 'indicacao', dias: 133 },
  { id: 'int-19', nome: 'Neide Tavares', tel: '(88) 9 9421-3063', papeis: ['interessado'], cidade: 'Crato', corretor: 'm-nivaldo', origem: 'whatsapp', dias: 67 },
  { id: 'int-20', nome: 'Ricardo Amorim', tel: '(88) 9 9421-3064', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-dayane', origem: 'site', dias: 24 },
  { id: 'int-21', nome: 'Isabel Cristina Rego', tel: '(88) 9 9421-3065', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: '', origem: 'site', dias: 0, obs: 'Veio pelo site hoje. Ninguém assumiu ainda.' },
  { id: 'int-22', nome: 'Paulo Henrique Vieira', tel: '(88) 9 9421-3066', papeis: ['interessado'], cidade: 'Crato', corretor: '', origem: 'site', dias: 0, obs: 'Veio pelo site hoje. Ninguém assumiu ainda.' },
  { id: 'int-23', nome: 'Aparecida Gomes', tel: '(88) 9 9421-3067', papeis: ['interessado'], cidade: 'Barbalha', corretor: '', origem: 'whatsapp', dias: 1, obs: 'Ninguém assumiu ainda.' },
  { id: 'int-24', nome: 'Nelson Figueira', tel: '(88) 9 9421-3068', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-elenir', origem: 'portal', dias: 88 },
  { id: 'int-25', nome: 'Verônica Sales', tel: '(88) 9 9421-3069', papeis: ['interessado'], cidade: 'Juazeiro do Norte', corretor: 'm-nivaldo', origem: 'site', dias: 19 },
]

export const PESSOAS: Pessoa[] = ENTRADAS.map(pessoa)
