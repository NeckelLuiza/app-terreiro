import type { Album, DadosDaCasa, Foto, Usuario } from '../dados/tipos';
import { hoje } from '../utilitarios/datas';

export interface FotoComDono extends Foto {
  /** id da pessoa que enviou, ou "casa" */
  dono: string;
  enviadaPor: string;
}

export const NOME_DO_ALBUM: Record<Album, string> = {
  homenagem: 'Homenagens',
  evento: 'Giras e batuques',
  obrigacao: 'Obrigações',
  geral: 'Geral',
};

export const todasAsFotos = (dados: DadosDaCasa): FotoComDono[] =>
  dados.fotos
    .flatMap((pessoa) => pessoa.itens.map((foto) => ({ ...foto, dono: pessoa.id, enviadaPor: pessoa.nome || 'Alguém' })))
    .sort((a, b) => b.enviadaEm.localeCompare(a.enviadaEm));

export const fotosDe = (dados: DadosDaCasa, album: Album, referencia: string) =>
  todasAsFotos(dados).filter((f) => f.album === album && f.referencia === referencia);

/** Título e data da homenagem, do evento ou da lista em que a foto foi guardada. */
export function ocasiaoDaFoto(dados: DadosDaCasa, foto: Foto): { titulo: string; data: string } {
  if (foto.album === 'homenagem') {
    const homenagem = dados.homenagens.find((h) => h.id === foto.referencia);
    return { titulo: homenagem?.nome ?? 'Homenagem', data: homenagem?.data ?? '' };
  }
  if (foto.album === 'evento') {
    const evento = dados.eventos.find((e) => e.id === foto.referencia);
    return { titulo: evento?.titulo ?? 'Evento', data: evento?.data ?? '' };
  }
  if (foto.album === 'obrigacao') {
    const lista = dados.listas.find((l) => l.id === foto.referencia);
    return { titulo: lista?.titulo ?? 'Obrigação', data: lista?.data ?? '' };
  }
  return { titulo: 'Galeria geral', data: '' };
}

/** Foto de evento do tipo "Obrigação" aparece junto das obrigações. */
export function albumParaMostrar(dados: DadosDaCasa, foto: Foto): Album {
  const evento = foto.album === 'evento' && dados.eventos.find((e) => e.id === foto.referencia);
  return evento && evento.tipo === 'Obrigação' ? 'obrigacao' : foto.album;
}

export interface GrupoDeFotos {
  chave: string;
  titulo: string;
  data: string;
  album: Album;
  fotos: FotoComDono[];
}

export function fotosAgrupadas(dados: DadosDaCasa, fotos: FotoComDono[]): GrupoDeFotos[] {
  const grupos = new Map<string, GrupoDeFotos>();
  for (const foto of fotos) {
    const chave = `${foto.album}|${foto.referencia}`;
    const grupo = grupos.get(chave) ?? { chave, ...ocasiaoDaFoto(dados, foto), album: albumParaMostrar(dados, foto), fotos: [] };
    grupo.fotos.push(foto);
    grupos.set(chave, grupo);
  }
  const dataDoGrupo = (g: GrupoDeFotos) => g.data || g.fotos[0].enviadaEm;
  return [...grupos.values()].sort((a, b) => dataDoGrupo(b).localeCompare(dataDoGrupo(a)));
}

export const donoDasFotos = (usuario: Usuario) => usuario.filho ?? 'casa';
export const podeApagarFoto = (usuario: Usuario, foto: FotoComDono) => usuario.admin || foto.dono === usuario.filho;
export const arquivosDaFoto = (foto: Foto) => [foto.arquivo, foto.miniatura].filter((a): a is string => !!a);
export const eventosComFotos = (dados: DadosDaCasa) =>
  dados.eventos.filter((e) => e.data <= hoje()).sort((a, b) => b.data.localeCompare(a.data));
