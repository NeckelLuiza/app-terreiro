import { casaAgora, salvarNaHora } from '../../dados/casa';
import type { Foto } from '../../dados/tipos';

/** Muda a lista de fotos de uma pessoa (ou da "casa"). */
export function salvarFotos(dono: string, nome: string, mudar: (fotos: Foto[]) => Foto[]) {
  const atuais = casaAgora().dados.fotos.find((p) => p.id === dono)?.itens ?? [];
  return salvarNaHora('fotos', { id: dono, nome, itens: mudar(atuais) });
}
