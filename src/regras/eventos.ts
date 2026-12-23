import type { DadosDaCasa, Evento } from '../dados/tipos';
import { hoje } from '../utilitarios/datas';

const porDataEHora = (a: Evento, b: Evento) => (a.data + (a.hora ?? '')).localeCompare(b.data + (b.hora ?? ''));

export const proximosEventos = (dados: DadosDaCasa) => dados.eventos.filter((e) => e.data >= hoje()).sort(porDataEHora);
export const eventosDoDia = (dados: DadosDaCasa, dia: string) => dados.eventos.filter((e) => e.data === dia).sort(porDataEHora);
export const corDoTipo = (dados: DadosDaCasa, tipo: string) =>
  dados.configuracao.tiposDeEvento.find((t) => t.nome === tipo)?.cor ?? '#6b7280';

export const quantosConfirmaram = (dados: DadosDaCasa, evento: Evento) =>
  dados.respostas.filter((r) => r.confirmados?.[evento.id]).length;
export const quantosMarcaramPresenca = (dados: DadosDaCasa, evento: Evento) =>
  dados.respostas.filter((r) => r.presencas?.[evento.data]).length;
export const idDaPresenca = (data: string, filho: string) => `${data}_${filho}`;

/** Por quantos dias depois do evento o filho ainda pode marcar presença. */
export const DIAS_PARA_MARCAR_PRESENCA = 3;
