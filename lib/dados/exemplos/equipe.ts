import type { Membro } from '@/lib/tipos'

/**
 * Gente inventada. Nenhum nome, telefone ou e-mail daqui existe:
 * o repositório é público e dado de pessoa real nunca entra em arquivo.
 */
export const MEMBROS: Membro[] = [
  {
    id: 'm-dono',
    nome: 'Rosângela Timbaúba',
    nivel: 'dono',
    creci: 'CRECI-CE 9.142-F',
    telefone: '(88) 9 9100-0001',
    email: 'rosangela@exemplo.invalid',
    cor: '#1C3D54',
    entrouEm: '2016-03-02',
    ativo: true,
  },
  {
    id: 'm-nivaldo',
    nome: 'Nivaldo Feitosa',
    nivel: 'corretor',
    creci: 'CRECI-CE 12.880-F',
    telefone: '(88) 9 9100-0002',
    email: 'nivaldo@exemplo.invalid',
    cor: '#C2683C',
    entrouEm: '2018-08-14',
    ativo: true,
  },
  {
    id: 'm-dayane',
    nome: 'Dayane Querino',
    nivel: 'corretor',
    creci: 'CRECI-CE 15.307-F',
    telefone: '(88) 9 9100-0003',
    email: 'dayane@exemplo.invalid',
    cor: '#2E6B4F',
    entrouEm: '2021-02-01',
    ativo: true,
  },
  {
    id: 'm-elenir',
    nome: 'Elenir Sampaio',
    nivel: 'corretor',
    creci: 'CRECI-CE 17.994-F',
    telefone: '(88) 9 9100-0004',
    email: 'elenir@exemplo.invalid',
    cor: '#7A4A86',
    entrouEm: '2023-06-19',
    ativo: true,
  },
  {
    id: 'm-joselia',
    nome: 'Josélia Bastos',
    nivel: 'atendimento',
    creci: '',
    telefone: '(88) 9 9100-0005',
    email: 'joselia@exemplo.invalid',
    cor: '#8A6D3B',
    entrouEm: '2022-11-07',
    ativo: true,
  },
]

export const CORRETORES = MEMBROS.filter((m) => m.nivel === 'dono' || m.nivel === 'corretor')
