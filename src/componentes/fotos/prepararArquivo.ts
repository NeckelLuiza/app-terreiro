import { banco } from '../../dados/casa';
import type { Album, Foto } from '../../dados/tipos';
import { novoId } from '../../utilitarios/textos';

const MAIOR_VIDEO = 32 * 1024 * 1024; // limite do banco

/** Fotos de celular são enormes: reduz antes de enviar para economizar espaço e internet. */
async function reduzirImagem(arquivo: File, maiorLado: number, qualidade: number): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, maiorLado / Math.max(imagem.width, imagem.height));
  const tela = document.createElement('canvas');
  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);
  tela.getContext('2d')!.drawImage(imagem, 0, 0, tela.width, tela.height);
  imagem.close();
  return new Promise((pronto, falhou) =>
    tela.toBlob((blob) => (blob ? pronto(blob) : falhou(new Error('imagem inválida'))), 'image/jpeg', qualidade),
  );
}

/** Motivo para não aceitar o arquivo, ou vazio se está tudo certo. */
export function problemaDoArquivo(arquivo: File): string {
  const video = arquivo.type.startsWith('video/');
  if (video && arquivo.size > MAIOR_VIDEO) return `${arquivo.name} passou de 32 MB e não foi enviado.`;
  if (!video && !arquivo.type.startsWith('image/')) return `${arquivo.name} não é foto nem vídeo.`;
  return '';
}

export async function enviarArquivo(arquivo: File, dono: string, onde: { album: Album; referencia: string; legenda: string }): Promise<Foto> {
  const id = novoId();
  const caminho = `${dono}/${id}`;
  const base = { id, ...onde, enviadaEm: new Date().toISOString() };

  if (arquivo.type.startsWith('video/')) {
    const extensao = (arquivo.name.split('.').pop() ?? '').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
    const destino = `${caminho}.${extensao}`;
    await banco().enviarArquivo(destino, arquivo);
    return { ...base, tipo: 'video', arquivo: destino };
  }
  const [grande, pequena] = await Promise.all([reduzirImagem(arquivo, 1600, 0.82), reduzirImagem(arquivo, 360, 0.75)]);
  await banco().enviarArquivo(`${caminho}.jpg`, grande);
  await banco().enviarArquivo(`${caminho}_p.jpg`, pequena);
  return { ...base, tipo: 'imagem', arquivo: `${caminho}.jpg`, miniatura: `${caminho}_p.jpg` };
}
