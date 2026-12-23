import { useSyncExternalStore } from 'react';

const TAMANHOS = [
  { nome: 'Letra grande', valor: 1.12 },
  { nome: 'Letra bem grande', valor: 1.28 },
  { nome: 'Letra normal', valor: 1 },
];
const ouvintes = new Set<() => void>();
const escolhido = () => (Number(localStorage.letra) || 0) % TAMANHOS.length;

export const useTamanhoDaLetra = () =>
  useSyncExternalStore((ouvinte) => {
    ouvintes.add(ouvinte);
    return () => ouvintes.delete(ouvinte);
  }, () => TAMANHOS[escolhido()].valor);

/** Passa para o próximo tamanho e devolve o nome dele. */
export function trocarTamanhoDaLetra(): string {
  localStorage.letra = (escolhido() + 1) % TAMANHOS.length;
  ouvintes.forEach((avisarTela) => avisarTela());
  return TAMANHOS[escolhido()].nome;
}
