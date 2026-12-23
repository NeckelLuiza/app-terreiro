import type { Campo } from '../../../componentes/formulario/Formulario';
import type { DadosDaCasa, ListaDeObrigacao } from '../../../dados/tipos';
import { filhosDaCasa } from '../../../regras/filhos';

export type DadosDaLista = Pick<ListaDeObrigacao, 'titulo' | 'filho' | 'data'>;

export const camposDaLista = (dados: DadosDaCasa): Campo<DadosDaLista>[] => [
  { nome: 'titulo', rotulo: 'Obrigação / ocasião', obrigatorio: true, larguraToda: true, exemplo: 'Ex.: Amaci, Festa de Iemanjá' },
  {
    nome: 'filho', rotulo: 'Filho(a)', tipo: 'escolha',
    opcoes: [
      { valor: '', nome: 'Casa toda (todos os filhos veem)' },
      ...filhosDaCasa(dados).map((f) => ({ valor: f.id, nome: f.nome })),
    ],
  },
  { nome: 'data', rotulo: 'Data', tipo: 'date' },
];
