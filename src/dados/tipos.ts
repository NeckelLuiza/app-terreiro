/** Formato de tudo o que o app guarda. É o contrato entre o front e o back. */

/** "2026-12-23" */
export type Data = string;
/** "2026-12" */
export type Mes = string;
/** Campo numérico de formulário: fica vazio quando a pessoa não preenche. */
export type NumeroOuVazio = number | '';

export interface TipoDeEvento {
  nome: string;
  cor: string;
}

export interface ConfiguracaoDaCasa {
  id: string;
  nome: string;
  dirigente: string;
  mensalidade: number;
  diaVencimento: number;
  /** Primeiro mês cobrado. Vazio = mês atual. */
  cobrarDesde: Mes;
  /** Dias sem presença para o filho aparecer como "sumido". */
  diasSumido: number;
  tiposDeEvento: TipoDeEvento[];
}

export type Situacao = 'Ativo' | 'Afastado' | 'Desligado';

export interface Filho {
  id: string;
  nome: string;
  /** O banco usa "status" para cortar o acesso de quem foi desligado. */
  status: Situacao;
  telefone?: string;
  nascimento?: Data;
  orixa?: string;
  segundoOrixa?: string;
  guias?: string;
  funcao?: string;
  entrada?: Data;
  ultimaObrigacao?: Data;
  /** Vazio = usa o valor padrão da casa. */
  mensalidade?: NumeroOuVazio;
  observacoes?: string;
}

export interface Evento {
  id: string;
  titulo: string;
  tipo: string;
  data: Data;
  hora?: string;
  responsavel?: string;
  observacoes?: string;
}

/** id = "mês_filho" */
export interface Mensalidade {
  id: string;
  mes: Mes;
  filho: string;
  valor: number;
  data: Data;
}

export interface ItemDeHomenagem {
  id: string;
  categoria: string;
  nome: string;
  quantidade: number;
  unidade: string;
}

export interface Homenagem {
  id: string;
  nome: string;
  data: Data;
  /** Contribuição sugerida por filho. */
  valor: number;
  observacoes?: string;
  itens?: ItemDeHomenagem[];
  /** Itens que a administração atribuiu a quem não usa o app: item → filho → quanto leva. */
  atribuicoes?: Record<string, Record<string, { nome: string; quantidade: number }>>;
}

/** Contribuição recebida. id = "homenagem_filho" */
export interface Contribuicao {
  id: string;
  homenagem: string;
  filho: string;
  valor: number;
  data: Data;
}

export interface Lanche {
  id: string;
  descricao: string;
  data: Data;
  responsavel?: string;
  vendido: number;
  gasto: NumeroOuVazio;
  observacoes?: string;
}

export type TipoDeLancamento = 'Entrada' | 'Saída';

export interface Lancamento {
  id: string;
  tipo: TipoDeLancamento;
  descricao: string;
  categoria: string;
  valor: number;
  data: Data;
  observacoes?: string;
}

export interface ItemDeEstoque {
  id: string;
  nome: string;
  categoria: string;
  unidade: string;
  quantidade: NumeroOuVazio;
  minimo: NumeroOuVazio;
  observacoes?: string;
}

/** Presença marcada pela administração. id = "data_filho" */
export interface Presenca {
  id: string;
  filho: string;
  data: Data;
  evento: string;
}

export interface RegistroDoHistorico {
  id: string;
  filho: string;
  data: Data;
  texto: string;
}

export interface ItemDeLista {
  id: string;
  nome: string;
  quantidade: string;
  /** A casa já separou. */
  separado: boolean;
}

export interface BlocoDeLista {
  id: string;
  nome: string;
  itens: ItemDeLista[];
}

export interface ListaDeObrigacao {
  id: string;
  titulo: string;
  /** Vazio = lista da casa toda. */
  filho: string;
  data?: Data;
  blocos: BlocoDeLista[];
}

export interface Promessa {
  valor: number;
  observacao: string;
  data: Data;
}

/** O que cada filho marcou no app dele. id = id do filho */
export interface RespostasDoFilho {
  id: string;
  /** evento → vai */
  confirmados?: Record<string, true>;
  /** data → evento */
  presencas?: Record<Data, string>;
  /** homenagem → contribuição prometida */
  promessas?: Record<string, Promessa>;
  /** "lista_item" → vai levar */
  itensDeListas?: Record<string, true>;
}

/** O que cada filho leva nas homenagens; todos podem ver. id = id do filho */
export interface ItensQueLeva {
  id: string;
  nome: string;
  filho: string;
  /** "homenagem_item" → quantidade */
  itens: Record<string, number>;
}

export type Album = 'homenagem' | 'evento' | 'obrigacao' | 'geral';

export interface Foto {
  id: string;
  tipo: 'imagem' | 'video';
  album: Album;
  /** id da homenagem, do evento ou da lista; vazio na galeria geral. */
  referencia: string;
  legenda: string;
  enviadaEm: string;
  arquivo: string;
  miniatura?: string;
}

/** Fotos enviadas por uma pessoa. id = id do filho, ou "casa" */
export interface FotosDaPessoa {
  id: string;
  nome: string;
  itens: Foto[];
}

/** Todas as coleções guardadas, com o tipo de cada registro. */
export interface Colecoes {
  filhos: Filho;
  eventos: Evento;
  presencas: Presenca;
  historico: RegistroDoHistorico;
  mensalidades: Mensalidade;
  homenagens: Homenagem;
  contribuicoes: Contribuicao;
  lanches: Lanche;
  lancamentos: Lancamento;
  estoque: ItemDeEstoque;
  listas: ListaDeObrigacao;
  respostas: RespostasDoFilho;
  itensQueLevam: ItensQueLeva;
  fotos: FotosDaPessoa;
}
export type NomeDeColecao = keyof Colecoes;

/** Link pessoal de um filho. Só a administração lê. */
export interface Acesso {
  filho: string;
  codigo: string;
  /** Quando entrou pela primeira vez; vazio = ainda não entrou. */
  entrou: string | null;
}

export type DadosDaCasa = { [C in NomeDeColecao]: Colecoes[C][] } & {
  configuracao: ConfiguracaoDaCasa;
  acessos: Acesso[];
};

export interface Usuario {
  admin: boolean;
  filho: string | null;
  nome: string | null;
}
