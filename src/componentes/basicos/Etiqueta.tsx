import type { ReactNode } from 'react';
import './Etiqueta.css';

type Cor = 'cinza' | 'azul' | 'boa' | 'ruim' | 'alerta';

export function Etiqueta({ cor = 'cinza', children }: { cor?: Cor; children: ReactNode }) {
  return <span className={`etiqueta etiqueta-${cor}`}>{children}</span>;
}

/** Bolinha com a cor do tipo de evento. */
export function Bolinha({ cor }: { cor: string }) {
  return <span className="bolinha" style={{ background: cor }} />;
}
