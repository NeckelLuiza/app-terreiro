import type { Acesso, DadosDaCasa } from '../dados/tipos';
import { primeiroNome } from '../utilitarios/textos';
import { nomeDoFilho } from './filhos';

/** ABCD2345 → ABCD-2345 */
export const codigoLegivel = (codigo: string) => `${codigo.slice(0, 4)}-${codigo.slice(4)}`;
const linkPessoal = (codigo: string) => `${location.origin}${location.pathname}?c=${codigo}`;

export const textoDoConvite = (dados: DadosDaCasa, { filho, codigo }: Acesso) =>
  [
    `Axé, ${primeiroNome(nomeDoFilho(dados, filho))}! Este é o seu acesso ao app do ${dados.configuracao.nome}.`,
    `Toque no link para abrir:\n${linkPessoal(codigo)}`,
    `Esse link é só seu, por favor não repasse. Se o app pedir um código, digite: ${codigoLegivel(codigo)}`,
  ].join('\n\n');

/** Só os números, com o 55 do Brasil na frente. */
export function telefoneParaWhatsApp(telefone = ''): string {
  const numeros = telefone.replace(/\D/g, '');
  if (!numeros) return '';
  return numeros.length >= 12 && numeros.startsWith('55') ? numeros : `55${numeros}`;
}

export const linkDoWhatsApp = (telefone?: string, mensagem?: string) =>
  `https://wa.me/${telefoneParaWhatsApp(telefone)}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
