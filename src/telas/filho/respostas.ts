import { avisar } from '../../utilitarios/aviso';
import { hoje } from '../../utilitarios/datas';
import { casaAgora, salvarNaHora } from '../../dados/casa';
import type { Evento, Homenagem, ItemDeHomenagem, RespostasDoFilho } from '../../dados/tipos';
import { nomeDoFilho, respostasDe } from '../../regras/filhos';
import { chaveDoItem, quantoEuLevo } from '../../regras/homenagens';

/**
 * O que o filho marca no app: "Eu vou", presença, contribuição e o que leva.
 * Lê sempre o estado do momento, para que toques rápidos não se percam.
 */
async function mudarRespostas(mudar: (atuais: RespostasDoFilho) => Partial<RespostasDoFilho>): Promise<boolean> {
  const { dados, usuario } = casaAgora();
  if (!usuario.filho) return false;
  const atuais = respostasDe(dados, usuario.filho) ?? { id: usuario.filho };
  return salvarNaHora('respostas', { ...atuais, ...mudar(atuais) });
}

/** Tira a chave se já existe; põe o valor se não existe. */
function alternar<T>(registro: Record<string, T> = {}, chave: string, valor: T): Record<string, T> {
  const { [chave]: existente, ...outros } = registro;
  return existente === undefined ? { ...registro, [chave]: valor } : outros;
}

export const alternarEuVou = (evento: Evento) =>
  mudarRespostas((r) => ({ confirmados: alternar(r.confirmados, evento.id, true) }));

export async function alternarPresenca(evento: Evento) {
  if (await mudarRespostas((r) => ({ presencas: alternar(r.presencas, evento.data, evento.id) }))) avisar('Presença atualizada');
}

export const alternarItemDaLista = (chave: string) =>
  mudarRespostas((r) => ({ itensDeListas: alternar(r.itensDeListas, chave, true) }));

export async function prometer(homenagem: Homenagem, valor: number, observacao: string) {
  const promessa = { valor, observacao, data: hoje() };
  if (await mudarRespostas((r) => ({ promessas: { ...r.promessas, [homenagem.id]: promessa } }))) {
    avisar('Contribuição registrada. Obrigado!');
  }
}

export const desfazerPromessa = (homenagem: Homenagem) =>
  mudarRespostas((r) => {
    const { [homenagem.id]: _, ...outras } = r.promessas ?? {};
    return { promessas: outras };
  });

export function mudarQuantoLevo(homenagem: Homenagem, item: ItemDeHomenagem, passo: 1 | -1) {
  const { dados, usuario } = casaAgora();
  if (!usuario.filho) return;
  const quantidade = Math.max(0, quantoEuLevo(dados, usuario.filho, homenagem.id, item.id) + passo);
  const { [chaveDoItem(homenagem.id, item.id)]: _, ...outros } =
    dados.itensQueLevam.find((l) => l.id === usuario.filho)?.itens ?? {};
  return salvarNaHora('itensQueLevam', {
    id: usuario.filho,
    filho: usuario.filho,
    nome: usuario.nome || nomeDoFilho(dados, usuario.filho) || 'Filho',
    itens: quantidade ? { ...outros, [chaveDoItem(homenagem.id, item.id)]: quantidade } : outros,
  });
}
