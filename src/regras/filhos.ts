import type { DadosDaCasa, Filho } from '../dados/tipos';
import { diasDesde, mesAtual } from '../utilitarios/datas';
import { compararNomes } from '../utilitarios/textos';

export const filhosAtivos = (dados: DadosDaCasa) => dados.filhos.filter((f) => f.status === 'Ativo').sort(compararNomes);
export const filhosDaCasa = (dados: DadosDaCasa) => dados.filhos.filter((f) => f.status !== 'Desligado').sort(compararNomes);
export const nomeDoFilho = (dados: DadosDaCasa, id: string) => dados.filhos.find((f) => f.id === id)?.nome ?? '';
export const respostasDe = (dados: DadosDaCasa, id: string | null) => dados.respostas.find((r) => r.id === id);

export const acessoDe = (dados: DadosDaCasa, id: string) => dados.acessos.find((a) => a.filho === id);
export const jaEntrouNoApp = (dados: DadosDaCasa, id: string) => !!acessoDe(dados, id)?.entrou;

const datasDePresenca = (dados: DadosDaCasa, id: string) => [
  ...dados.presencas.filter((p) => p.filho === id).map((p) => p.data),
  ...Object.keys(respostasDe(dados, id)?.presencas ?? {}),
];
export const ultimaPresenca = (dados: DadosDaCasa, id: string) => datasDePresenca(dados, id).sort().at(-1);

const todasAsPresencas = (dados: DadosDaCasa) => [
  ...dados.presencas.map((p) => p.data),
  ...dados.respostas.flatMap((r) => Object.keys(r.presencas ?? {})),
];
export const temPresencas = (dados: DadosDaCasa) => todasAsPresencas(dados).length > 0;

/** Ativo que não aparece há mais dias que o limite dos Ajustes. */
export function estaSumido(dados: DadosDaCasa, filho: Filho): boolean {
  if (filho.status !== 'Ativo') return false;
  const limite = dados.configuracao.diasSumido;
  const ultima = ultimaPresenca(dados, filho.id);
  if (ultima) return diasDesde(ultima) > limite;
  // nunca apareceu: só conta se a casa já registra presença há tempo e o filho não é novo
  const primeiraDaCasa = todasAsPresencas(dados).sort()[0];
  const filhoNovo = !!filho.entrada && diasDesde(filho.entrada) <= limite;
  return !!primeiraDaCasa && diasDesde(primeiraDaCasa) > limite && !filhoNovo;
}

export function aniversariantesDoMes(dados: DadosDaCasa) {
  const mes = mesAtual().slice(5);
  return filhosDaCasa(dados)
    .filter((f) => f.nascimento?.slice(5, 7) === mes)
    .sort((a, b) => a.nascimento!.slice(8).localeCompare(b.nascimento!.slice(8)));
}
