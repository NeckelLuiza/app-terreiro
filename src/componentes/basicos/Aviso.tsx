import { useEffect, useState } from 'react';
import { aoAvisar } from '../../utilitarios/aviso';
import './Aviso.css';

/** Mensagem curta no rodapé. Para mostrar uma, chame `avisar('texto')`. */
export function Aviso() {
  const [mensagem, setMensagem] = useState('');
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    let relogio = 0;
    aoAvisar((nova) => {
      setMensagem(nova);
      setVisivel(true);
      clearTimeout(relogio);
      relogio = window.setTimeout(() => setVisivel(false), 3500);
    });
    return () => clearTimeout(relogio);
  }, []);

  return <div className={`aviso ${visivel ? 'aviso-visivel' : ''}`} role="status">{mensagem}</div>;
}
