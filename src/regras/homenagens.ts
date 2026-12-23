import type { DadosDaCasa, Filho, Homenagem, ItemDeHomenagem } from '../dados/tipos';
import { anoAtual, dataCurta, hoje } from '../utilitarios/datas';
import { filhosAtivos, respostasDe } from './filhos';

const porData = (a: Homenagem, b: Homenagem) => a.data.localeCompare(b.data);
const somar = (valores: number[]) => valores.reduce((total, valor) => total + (Number(valor) || 0), 0);

export const homenagensDoAno = (dados: DadosDaCasa, ano: number) =>
  dados.homenagens.filter((h) => h.data.startsWith(String(ano))).sort(porData);
/** Deste ano em diante: em dezembro, as homenagens de janeiro e fevereiro já contam. */
export const homenagensEmCobranca = (dados: DadosDaCasa) =>
  dados.homenagens.filter((h) => h.data >= String(anoAtual())).sort(porData);
export const proximasHomenagens = (dados: DadosDaCasa) => dados.homenagens.filter((h) => h.data >= hoje()).sort(porData);

/* ---------- contribuições em dinheiro ---------- */

export const idDaContribuicao = (homenagem: string, filho: string) => `${homenagem}_${filho}`;
export const contribuicaoDe = (dados: DadosDaCasa, homenagem: string, filho: string) =>
  dados.contribuicoes.find((c) => c.id === idDaContribuicao(homenagem, filho));
export const promessaDe = (dados: DadosDaCasa, homenagem: string, filho: string | null) =>
  respostasDe(dados, filho)?.promessas?.[homenagem];

export const quantoDeveEmHomenagens = (dados: DadosDaCasa, filho: Filho) =>
  filho.status !== 'Ativo'
    ? 0
    : somar(homenagensEmCobranca(dados).filter((h) => !contribuicaoDe(dados, h.id, filho.id)).map((h) => h.valor));

export function resumoDasContribuicoes(dados: DadosDaCasa, homenagem: Homenagem) {
  const ativos = filhosAtivos(dados);
  const recebidas = dados.contribuicoes.filter((c) => c.homenagem === homenagem.id);
  const faltam = ativos.filter((f) => !contribuicaoDe(dados, homenagem.id, f.id));
  const promessas = ativos.flatMap((f) => promessaDe(dados, homenagem.id, f.id) ?? []);
  return {
    ativos: ativos.length,
    pagaram: recebidas.length,
    recebido: somar(recebidas.map((c) => c.valor)),
    faltam,
    emAberto: faltam.length * homenagem.valor,
    prometeram: promessas.length,
    prometido: somar(promessas.map((p) => p.valor)),
  };
}

export const totalEmAberto = (dados: DadosDaCasa) =>
  somar(homenagensEmCobranca(dados).map((h) => resumoDasContribuicoes(dados, h).emAberto));

/* ---------- itens que cada um leva ---------- */

export const chaveDoItem = (homenagem: string, item: string) => `${homenagem}_${item}`;
export const quantoEuLevo = (dados: DadosDaCasa, filho: string | null, homenagem: string, item: string) =>
  dados.itensQueLevam.find((l) => l.id === filho)?.itens[chaveDoItem(homenagem, item)] ?? 0;
export const itensQueEuLevo = (dados: DadosDaCasa, filho: string | null, homenagem: Homenagem) =>
  (homenagem.itens ?? [])
    .map((item) => ({ ...item, quantidade: quantoEuLevo(dados, filho, homenagem.id, item.id) }))
    .filter((item) => item.quantidade > 0);

export interface QuemLeva {
  nome: string;
  quantidade: number;
  /** Marcou pelo app; se falso, foi a administração que atribuiu. */
  peloApp: boolean;
}

export function quemLeva(dados: DadosDaCasa, homenagem: Homenagem, item: ItemDeHomenagem): QuemLeva[] {
  const peloApp = dados.itensQueLevam.map((l) => ({
    nome: l.nome || 'Filho',
    quantidade: l.itens[chaveDoItem(homenagem.id, item.id)] ?? 0,
    peloApp: true,
  }));
  const atribuidos = Object.values(homenagem.atribuicoes?.[item.id] ?? {}).map((a) => ({ ...a, peloApp: false }));
  return [...peloApp, ...atribuidos].filter((q) => q.quantidade > 0);
}

export const quantidadeGarantida = (dados: DadosDaCasa, homenagem: Homenagem, item: ItemDeHomenagem) =>
  somar(quemLeva(dados, homenagem, item).map((q) => q.quantidade));

export function resumoDosItens(dados: DadosDaCasa, homenagem: Homenagem) {
  const itens = homenagem.itens ?? [];
  const garantidos = itens.filter((i) => quantidadeGarantida(dados, homenagem, i) >= i.quantidade);
  return { total: itens.length, garantidos: garantidos.length };
}

export const textoDoItem = (item: Pick<ItemDeHomenagem, 'nome' | 'quantidade' | 'unidade'>) =>
  [item.quantidade, item.unidade, item.nome].filter(Boolean).join(' ');

/** [nome, itens que leva], em ordem alfabética. */
export function itensPorPessoa(dados: DadosDaCasa, homenagem: Homenagem): [string, ItemDeHomenagem[]][] {
  const pessoas = new Map<string, ItemDeHomenagem[]>();
  for (const item of homenagem.itens ?? []) {
    for (const { nome, quantidade } of quemLeva(dados, homenagem, item)) {
      pessoas.set(nome, [...(pessoas.get(nome) ?? []), { ...item, quantidade }]);
    }
  }
  return [...pessoas].sort(([a], [b]) => a.localeCompare(b, 'pt'));
}

/** Texto para colar no WhatsApp. */
export function textoDeQuemLeva(dados: DadosDaCasa, homenagem: Homenagem): string {
  const pessoas = itensPorPessoa(dados, homenagem).map(([nome, itens]) => `• ${nome}: ${itens.map(textoDoItem).join(', ')}`);
  const faltam = (homenagem.itens ?? [])
    .map((item) => ({ ...item, quantidade: item.quantidade - quantidadeGarantida(dados, homenagem, item) }))
    .filter((item) => item.quantidade > 0)
    .map((item) => `• ${textoDoItem(item)}`);
  return [
    `${dados.configuracao.nome}\n${homenagem.nome} — ${dataCurta(homenagem.data)}`,
    `Quem leva o quê:\n${pessoas.join('\n') || '(ninguém marcou ainda)'}`,
    faltam.length ? `Ainda falta:\n${faltam.join('\n')}` : 'Todos os itens estão garantidos. Axé!',
  ].join('\n\n');
}
