const formatoReal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const reais = (valor: number | '' | undefined) => formatoReal.format(Number(valor) || 0);

/** plural(1, 'filho', 'filhos') → "filho" */
export const plural = (quantos: number, um: string, varios: string) => (quantos === 1 ? um : varios);

/** Sem acentos, maiúsculas nem espaços sobrando: serve para buscar e comparar. */
export const simplificar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ');

export const contem = (texto: string, busca: string) => simplificar(texto).includes(simplificar(busca));

export const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0] ?? '';

const PALAVRAS_SEM_INICIAL = /^(de|da|do|das|dos|e|é|terreiro|tenda|centro)$/i;
export const iniciais = (nome: string) =>
  nome
    .split(/\s+/)
    .filter((palavra) => palavra && !PALAVRAS_SEM_INICIAL.test(palavra))
    .slice(0, 2)
    .map((palavra) => palavra[0].toUpperCase())
    .join('');

export const compararNomes = (a: { nome: string }, b: { nome: string }) => a.nome.localeCompare(b.nome, 'pt');

export const novoId = () => crypto.randomUUID().replaceAll('-', '').slice(0, 16);

export const nomeDeArquivo = (texto: string) => texto.replace(/[^\p{L}\p{N} _.-]/gu, '').trim();
