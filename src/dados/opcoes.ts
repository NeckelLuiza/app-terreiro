import type { ConfiguracaoDaCasa, Situacao, TipoDeEvento } from './tipos';

/** Opções fixas dos formulários e valores iniciais da casa. */

export const ORIXAS = [
  'A definir', 'Exu', 'Ogum', 'Oxóssi', 'Xangô', 'Oyá / Iansã', 'Oxum', 'Iemanjá', 'Nanã', 'Omolu / Obaluaê',
  'Oxumaré', 'Ossain', 'Logunedé', 'Obá', 'Ewá', 'Ibeji', 'Oxalá',
];
export const ENTIDADES = [
  'Caboclos', 'Pretos Velhos', 'Erês / Crianças', 'Exu', 'Pombagira', 'Baianos', 'Boiadeiros', 'Marinheiros',
  'Ciganos', 'Malandros', 'Bará',
];
export const FUNCOES = [
  'A definir', 'Médium de incorporação', 'Médium em desenvolvimento', 'Cambono(a)', 'Ogã', 'Ekedi',
  'Pai/Mãe Pequeno(a)', 'Abiã', 'Iaô', 'Ebomi', 'Assistência / Consulente',
];
export const SITUACOES: Situacao[] = ['Ativo', 'Afastado', 'Desligado'];

export const JOGO_OU_CONSULTA = 'Jogo / Consulta';
export const CATEGORIAS_DE_ENTRADA = ['Doação', JOGO_OU_CONSULTA, 'Rifa / Bingo', 'Outras entradas'];
export const CATEGORIAS_DE_SAIDA = [
  'Materiais rituais', 'Aluguel', 'Água / Luz / Gás', 'Alimentos', 'Manutenção', 'Outras saídas',
];
export const CATEGORIAS_DE_ESTOQUE = [
  'Velas', 'Ervas / Folhas', 'Guias / Fios de contas', 'Bebidas', 'Grãos / Alimentos', 'Louças / Ferramentas',
  'Tecidos / Roupas', 'Outros',
];
export const CATEGORIAS_DE_HOMENAGEM = [
  'Flores', 'Velas', 'Comidas', 'Frutas', 'Bebidas', 'Decoração', 'Roupas / Tecidos', 'Outros',
];

export const TIPOS_DE_EVENTO: TipoDeEvento[] = [
  { nome: 'Gira', cor: '#2f8a55' },
  { nome: 'Batuque', cor: '#c2410c' },
  { nome: 'Homenagem / Festa', cor: '#7b4bc4' },
  { nome: 'Obrigação', cor: '#b7791f' },
  { nome: 'Desenvolvimento', cor: '#2b6cb0' },
  { nome: 'Atendimento / Consulta', cor: '#0f766e' },
  { nome: 'Reunião', cor: '#6b7280' },
  { nome: 'Mutirão / Limpeza', cor: '#a2522d' },
];

export const CONFIGURACAO_PADRAO: ConfiguracaoDaCasa = {
  id: 'casa',
  nome: 'Terreiro Ogum e Iemanjá',
  dirigente: '',
  mensalidade: 50,
  diaVencimento: 10,
  cobrarDesde: '',
  diasSumido: 30,
  tiposDeEvento: TIPOS_DE_EVENTO,
};
