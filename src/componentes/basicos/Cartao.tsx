import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './Cartao.css';

interface Props {
  titulo?: ReactNode;
  /** Aparece à direita do título: um link, uma contagem… */
  aoLado?: ReactNode;
  children?: ReactNode;
}

export function Cartao({ titulo, aoLado, children }: Props) {
  return (
    <section className="cartao">
      {titulo && (
        <h2 className="cartao-titulo">
          {titulo}
          {aoLado != null && <span className="cartao-ao-lado">{aoLado}</span>}
        </h2>
      )}
      {children}
    </section>
  );
}

/** Cartão inteiro clicável. */
export function CartaoLink({ para, children }: { para: string; children: ReactNode }) {
  return (
    <Link className="cartao link-discreto" to={para}>
      {children}
    </Link>
  );
}
