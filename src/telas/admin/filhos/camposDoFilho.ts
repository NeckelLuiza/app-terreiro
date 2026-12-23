import type { Campo } from '../../../componentes/formulario/Formulario';
import { FUNCOES, ORIXAS, SITUACOES } from '../../../dados/opcoes';
import type { Filho } from '../../../dados/tipos';

export type DadosDoFilho = Omit<Filho, 'id'>;

export const CAMPOS_DO_FILHO: Campo<DadosDoFilho>[] = [
  { nome: 'nome', rotulo: 'Nome', obrigatorio: true, larguraToda: true },
  { nome: 'telefone', rotulo: 'Telefone / WhatsApp', tipo: 'tel' },
  { nome: 'nascimento', rotulo: 'Data de nascimento', tipo: 'date' },
  { nome: 'orixa', rotulo: 'Orixá de cabeça', tipo: 'escolha', opcoes: ORIXAS },
  { nome: 'segundoOrixa', rotulo: 'Juntó / segundo orixá' },
  { nome: 'guias', rotulo: 'Guias e entidades de trabalho', larguraToda: true, exemplo: 'Ex.: Caboclo Sete Flechas, Vovó Maria Conga…' },
  { nome: 'funcao', rotulo: 'Função na casa', tipo: 'escolha', opcoes: FUNCOES },
  { nome: 'status', rotulo: 'Situação', tipo: 'escolha', opcoes: SITUACOES },
  { nome: 'entrada', rotulo: 'Entrada na casa', tipo: 'date' },
  { nome: 'ultimaObrigacao', rotulo: 'Última obrigação', tipo: 'date' },
  { nome: 'mensalidade', rotulo: 'Mensalidade própria (R$) — vazio usa o padrão', tipo: 'number', minimo: 0, larguraToda: true },
  { nome: 'observacoes', rotulo: 'Observações (preceitos, saúde, contato de emergência…)', tipo: 'texto-longo', larguraToda: true },
];

export const FILHO_NOVO = { status: 'Ativo', orixa: 'A definir', funcao: 'A definir' } as const;
