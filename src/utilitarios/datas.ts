import type { Data, Mes } from '../dados/tipos';

export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export const doisDigitos = (n: number) => String(n).padStart(2, '0');
const comoTexto = (d: Date): Data => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
const primeiraMaiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

export function lerData(data: Data): Date {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(ano, (mes || 1) - 1, dia || 1);
}

export const hoje = (): Data => comoTexto(new Date());
export const mesAtual = (): Mes => hoje().slice(0, 7);
export const anoAtual = () => new Date().getFullYear();

export function hojeMais(dias: number): Data {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return comoTexto(d);
}

export function somarMeses(mes: Mes, quantos: number): Mes {
  const [ano, numero] = mes.split('-').map(Number);
  return comoTexto(new Date(ano, numero - 1 + quantos, 1)).slice(0, 7);
}

/** Quantos dias já se passaram; negativo para datas futuras. */
export const diasDesde = (data: Data) => Math.round((lerData(hoje()).getTime() - lerData(data).getTime()) / 864e5);

/** 23/12/2026 */
export const dataCurta = (data?: Data) => (data ? lerData(data).toLocaleDateString('pt-BR') : '');

/** Quarta-feira, 23 de dezembro */
export const dataLonga = (data: Data) =>
  primeiraMaiuscula(lerData(data).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));

/** dezembro de 2026 */
export const nomeDoMes = (mes: Mes) => lerData(mes).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

/** "Hoje", "Amanhã", "Daqui a 4 dias"… */
export function quando(data: Data): string {
  const faltam = -diasDesde(data);
  if (faltam === 0) return 'Hoje';
  if (faltam === 1) return 'Amanhã';
  if (faltam === -1) return 'Ontem';
  return faltam > 0 ? `Daqui a ${faltam} dias` : `Há ${-faltam} dias`;
}

export function saudacao(): string {
  const hora = new Date().getHours();
  return hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
}
