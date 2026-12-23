import type { Campo } from '../../../componentes/formulario/Formulario';
import type { Homenagem } from '../../../dados/tipos';

export type DadosDaHomenagem = Pick<Homenagem, 'nome' | 'data' | 'valor' | 'observacoes'>;

export const CAMPOS_DA_HOMENAGEM: Campo<DadosDaHomenagem>[] = [
  { nome: 'nome', rotulo: 'Homenagem', obrigatorio: true, larguraToda: true, exemplo: 'Ex.: Festa de Iemanjá' },
  { nome: 'data', rotulo: 'Data', tipo: 'date', obrigatorio: true },
  { nome: 'valor', rotulo: 'Contribuição sugerida por filho (R$)', tipo: 'number', minimo: 0, obrigatorio: true },
  { nome: 'observacoes', rotulo: 'Observações (os filhos também veem)', tipo: 'texto-longo', larguraToda: true },
];
