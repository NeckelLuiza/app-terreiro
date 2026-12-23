import type { DadosDaCasa, Filho, Mes } from '../dados/tipos';
import { doisDigitos, hoje, mesAtual, somarMeses } from '../utilitarios/datas';
import { filhosAtivos } from './filhos';

export const valorDaMensalidade = (dados: DadosDaCasa, filho: Filho) =>
  filho.mensalidade === '' || filho.mensalidade == null ? dados.configuracao.mensalidade : filho.mensalidade;

export const idDaMensalidade = (filho: string, mes: Mes) => `${mes}_${filho}`;
export const pagamentoDe = (dados: DadosDaCasa, filho: string, mes: Mes) =>
  dados.mensalidades.find((m) => m.id === idDaMensalidade(filho, mes));

export const primeiroMesCobrado = (dados: DadosDaCasa) => dados.configuracao.cobrarDesde || mesAtual();

/** O mês atual só conta como atrasado depois do dia de vencimento. */
export const ultimoMesVencido = (dados: DadosDaCasa) =>
  Number(hoje().slice(8)) > dados.configuracao.diaVencimento ? mesAtual() : somarMeses(mesAtual(), -1);

export function mesesAtrasados(dados: DadosDaCasa, filho: Filho): Mes[] {
  if (filho.status !== 'Ativo') return [];
  const entrou = filho.entrada?.slice(0, 7) ?? '';
  const inicio = primeiroMesCobrado(dados);
  const fim = ultimoMesVencido(dados);
  const atrasados: Mes[] = [];
  const LIMITE_DE_MESES = 120; // evita laço longo se alguém digitar um ano errado
  let mes = entrou > inicio ? entrou : inicio;
  for (let i = 0; mes <= fim && i < LIMITE_DE_MESES; i++, mes = somarMeses(mes, 1)) {
    if (!pagamentoDe(dados, filho.id, mes)) atrasados.push(mes);
  }
  return atrasados;
}

export function totalAtrasado(dados: DadosDaCasa) {
  let valor = 0;
  let filhos = 0;
  for (const filho of filhosAtivos(dados)) {
    const meses = mesesAtrasados(dados, filho).length;
    if (!meses) continue;
    filhos++;
    valor += meses * valorDaMensalidade(dados, filho);
  }
  return { valor, filhos };
}

/** Pagamento de mês passado é registrado na data de vencimento daquele mês. */
export const dataDoPagamento = (dados: DadosDaCasa, mes: Mes) =>
  mes === mesAtual() ? hoje() : `${mes}-${doisDigitos(Math.min(dados.configuracao.diaVencimento, 28))}`;
