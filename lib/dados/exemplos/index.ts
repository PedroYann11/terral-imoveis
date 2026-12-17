import type { Dados } from '@/lib/tipos'
import { APARENCIA } from './aparencia'
import { MEMBROS } from './equipe'
import { IMOVEIS } from './imoveis'
import { PESSOAS } from './pessoas'
import { COMISSOES, CONTRATOS, NEGOCIOS, PARCELAS, REPASSES, VISITAS } from './movimento'
import { LANCAMENTOS } from './caixa'

/** A carteira inteira da demonstração, montada uma vez. */
export const EXEMPLOS: Dados = {
  membros: MEMBROS,
  imoveis: IMOVEIS,
  pessoas: PESSOAS,
  visitas: VISITAS,
  negocios: NEGOCIOS,
  contratos: CONTRATOS,
  parcelas: PARCELAS,
  repasses: REPASSES,
  comissoes: COMISSOES,
  lancamentos: LANCAMENTOS,
  aparencia: APARENCIA,
}

export { MEMBROS, IMOVEIS, PESSOAS, APARENCIA }
