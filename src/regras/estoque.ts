import type { DadosDaCasa, ItemDeEstoque } from '../dados/tipos';

export const precisaRepor = (item: ItemDeEstoque) => (Number(item.quantidade) || 0) <= (Number(item.minimo) || 0);
export const itensParaRepor = (dados: DadosDaCasa) => dados.estoque.filter(precisaRepor);
