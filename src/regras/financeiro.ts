import { JOGO_OU_CONSULTA } from '../dados/opcoes';
import type { DadosDaCasa, Mes } from '../dados/tipos';

const doMes = <T extends { data: string }>(itens: T[], mes: Mes) => itens.filter((i) => i.data.startsWith(mes));
const somar = <T>(itens: T[], valor: (item: T) => number | '') =>
  itens.reduce((total, item) => total + (Number(valor(item)) || 0), 0);

export function resumoDosLanches(dados: DadosDaCasa, periodo: string) {
  const lanches = doMes(dados.lanches, periodo);
  const vendido = somar(lanches, (l) => l.vendido);
  const gasto = somar(lanches, (l) => l.gasto);
  return { vendido, gasto, lucro: vendido - gasto };
}

export function resumoDoMes(dados: DadosDaCasa, mes: Mes) {
  const lancamentos = doMes(dados.lancamentos, mes);
  const entradas = lancamentos.filter((l) => l.tipo === 'Entrada');
  const saidas = lancamentos.filter((l) => l.tipo === 'Saída');
  const lanches = resumoDosLanches(dados, mes);

  const mensalidades = somar(dados.mensalidades.filter((m) => m.mes === mes), (m) => m.valor);
  const homenagens = somar(doMes(dados.contribuicoes, mes), (c) => c.valor);
  const consultas = somar(entradas.filter((l) => l.categoria === JOGO_OU_CONSULTA), (l) => l.valor);
  const outrasEntradas = somar(entradas.filter((l) => l.categoria !== JOGO_OU_CONSULTA), (l) => l.valor);

  const entrou = mensalidades + homenagens + lanches.vendido + consultas + outrasEntradas;
  const saiu = somar(saidas, (l) => l.valor) + lanches.gasto;
  return { mensalidades, homenagens, lanches: lanches.vendido, consultas, outrasEntradas, entrou, saiu, saldo: entrou - saiu };
}

/** [categoria, valor], da maior para a menor. */
export function gastosPorCategoria(dados: DadosDaCasa, mes: Mes): [string, number][] {
  const gastos = new Map<string, number>();
  const juntar = (categoria: string, valor: number) => gastos.set(categoria, (gastos.get(categoria) ?? 0) + valor);
  doMes(dados.lancamentos, mes).filter((l) => l.tipo === 'Saída').forEach((l) => juntar(l.categoria, Number(l.valor) || 0));
  const { gasto } = resumoDosLanches(dados, mes);
  if (gasto) juntar('Ingredientes dos lanches', gasto);
  return [...gastos].sort((a, b) => b[1] - a[1]);
}
