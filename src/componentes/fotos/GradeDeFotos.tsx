import type { FotoComDono } from '../../regras/fotos';
import { abrirDialogo } from '../dialogo/Dialogo';
import { useEndereco } from './enderecos';
import { VerFoto } from './VerFoto';
import './GradeDeFotos.css';

export function GradeDeFotos({ fotos }: { fotos: FotoComDono[] }) {
  const abrir = (posicao: number) => abrirDialogo(<VerFoto fotos={fotos} posicaoInicial={posicao} />, true);
  return (
    <div className="grade-de-fotos">
      {fotos.map((foto, i) => <Miniatura key={foto.id} foto={foto} aoAbrir={() => abrir(i)} />)}
    </div>
  );
}

function Miniatura({ foto, aoAbrir }: { foto: FotoComDono; aoAbrir: () => void }) {
  const url = useEndereco(foto.miniatura);
  return (
    <button type="button" aria-label={foto.legenda || 'Abrir foto'} onClick={aoAbrir}>
      {foto.tipo === 'video' ? <span className="foto-play">▶</span> : url && <img src={url} alt={foto.legenda} loading="lazy" />}
    </button>
  );
}
