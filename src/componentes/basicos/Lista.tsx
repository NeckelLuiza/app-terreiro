import type { ReactNode } from 'react';
import './Lista.css';

/** Linhas separadas por um traço. Use `<li>` dentro. `emCartao` já desenha a caixa em volta. */
export function Lista({ children, emCartao }: { children: ReactNode; emCartao?: boolean }) {
  return <ul className={emCartao ? 'lista cartao lista-em-cartao' : 'lista'}>{children}</ul>;
}

/** Caixa tracejada para quando não há nada a mostrar. */
export function Vazio({ children }: { children: ReactNode }) {
  return <div className="vazio">{children}</div>;
}
