import { useEffect, useSyncExternalStore } from 'react';
import { banco } from '../../dados/casa';

/** Os arquivos são privados: cada endereço é pedido ao banco e vale por algumas horas. */
const VALIDADE = 5 * 3600 * 1000; // o banco dá 6 horas; renova antes de vencer

let enderecos: Record<string, { url: string; pedidoEm: number }> = {};
const ouvintes = new Set<() => void>();
let aPedir = new Set<string>();

const valido = (caminho: string) => {
  const guardado = enderecos[caminho];
  return guardado && Date.now() - guardado.pedidoEm < VALIDADE ? guardado.url : undefined;
};

async function pedir(caminhos: string[]) {
  const novos = await banco().enderecosDosArquivos(caminhos);
  const pedidoEm = Date.now();
  enderecos = { ...enderecos };
  for (const [caminho, url] of Object.entries(novos)) if (url) enderecos[caminho] = { url, pedidoEm };
  ouvintes.forEach((avisarTela) => avisarTela());
}

export async function buscarEndereco(caminho: string): Promise<string | undefined> {
  if (!valido(caminho)) await pedir([caminho]);
  return valido(caminho);
}

/** Endereço de uma miniatura; os pedidos da mesma tela vão juntos para o banco. */
export function useEndereco(caminho?: string): string | undefined {
  const url = useSyncExternalStore((ouvinte) => {
    ouvintes.add(ouvinte);
    return () => ouvintes.delete(ouvinte);
  }, () => (caminho ? valido(caminho) : undefined));

  useEffect(() => {
    if (!caminho || url) return;
    if (!aPedir.size) {
      setTimeout(() => {
        const caminhos = [...aPedir];
        aPedir = new Set();
        pedir(caminhos).catch(console.warn);
      });
    }
    aPedir.add(caminho);
  }, [caminho, url]);
  return url;
}
