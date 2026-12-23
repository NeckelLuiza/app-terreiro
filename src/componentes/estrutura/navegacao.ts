import type { NomeDoIcone } from '../basicos/Icone';

export interface ItemDoMenu {
  caminho: string;
  nome: string;
  icone: NomeDoIcone;
  descricao?: string;
}

/** Menu da administração, por grupo. No celular, o que não está na barra de baixo fica em "Mais". */
export const MENU_DA_ADMINISTRACAO: Record<string, ItemDoMenu[]> = {
  Casa: [
    { caminho: '/', nome: 'Início', icone: 'inicio' },
    { caminho: '/calendario', nome: 'Calendário', icone: 'calendario' },
    { caminho: '/homenagens', nome: 'Homenagens', icone: 'homenagens' },
    { caminho: '/fotos', nome: 'Fotos', icone: 'fotos', descricao: 'Fotos e vídeos de homenagens, giras, batuques e obrigações' },
  ],
  Pessoas: [
    { caminho: '/filhos', nome: 'Filhos', icone: 'filhos' },
    { caminho: '/acesso', nome: 'Acesso dos filhos', icone: 'acesso', descricao: 'Enviar o link de cada um pelo WhatsApp' },
  ],
  Dinheiro: [
    { caminho: '/mensalidades', nome: 'Mensalidades', icone: 'mensalidades', descricao: 'Quem pagou em cada mês' },
    { caminho: '/lanches', nome: 'Lanches', icone: 'lanches', descricao: 'Vendas e lucro para a casa' },
    { caminho: '/financeiro', nome: 'Financeiro', icone: 'financeiro', descricao: 'Entradas, saídas e saldo' },
  ],
  Materiais: [
    { caminho: '/listas', nome: 'Listas de obrigação', icone: 'listas', descricao: 'Itens de cada obrigação' },
    { caminho: '/estoque', nome: 'Estoque', icone: 'estoque', descricao: 'Velas, ervas, bebidas' },
  ],
  Sistema: [{ caminho: '/ajustes', nome: 'Ajustes', icone: 'ajustes', descricao: 'Dados da casa e tipos de evento' }],
};
const itens = Object.values(MENU_DA_ADMINISTRACAO).flat();
const NA_BARRA = ['/', '/calendario', '/homenagens', '/filhos'];

export const BARRA_DA_ADMINISTRACAO: ItemDoMenu[] = [
  ...itens.filter((item) => NA_BARRA.includes(item.caminho)),
  { caminho: '/mais', nome: 'Mais', icone: 'mais' },
];
export const estaNaBarra = (item: ItemDoMenu) => NA_BARRA.includes(item.caminho);

export const MENU_DO_FILHO: ItemDoMenu[] = [
  { caminho: '/', nome: 'Início', icone: 'inicio' },
  { caminho: '/calendario', nome: 'Agenda', icone: 'calendario' },
  { caminho: '/homenagens', nome: 'Homenagens', icone: 'homenagens' },
  { caminho: '/listas', nome: 'Listas', icone: 'listas' },
  { caminho: '/fotos', nome: 'Fotos', icone: 'fotos' },
];
export const BARRA_DO_FILHO = MENU_DO_FILHO.slice(0, 4);
