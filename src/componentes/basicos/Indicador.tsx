import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './Indicador.css';

interface Props {
  valor: ReactNode;
  legenda: ReactNode;
  /** Cor do tracinho no topo. */
  cor?: string;
  destaque?: boolean;
  /** Tela que abre ao tocar. */
  para?: string;
}

/** Número grande com legenda, para os resumos no topo das telas. */
export function Indicador({ valor, legenda, cor = 'var(--mar)', destaque, para }: Props) {
  const classe = `indicador ${destaque ? 'indicador-destaque' : ''}`;
  const conteudo = (
    <>
      <i style={{ background: destaque ? '#7fd3a3' : cor }} />
      <b>{valor}</b>
      <span>{legenda}</span>
    </>
  );
  return para ? <Link className={classe} to={para}>{conteudo}</Link> : <div className={classe}>{conteudo}</div>;
}

export function Indicadores({ children }: { children: ReactNode }) {
  return <div className="indicadores">{children}</div>;
}
