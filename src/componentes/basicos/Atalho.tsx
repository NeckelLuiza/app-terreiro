import { Link } from 'react-router-dom';
import { Icone, type NomeDoIcone } from './Icone';
import './Atalho.css';

export function Atalho({ para, icone, nome, descricao }: { para: string; icone: NomeDoIcone; nome: string; descricao: string }) {
  return (
    <Link className="atalho" to={para}>
      <Icone nome={icone} tamanho={26} />
      <b>{nome}</b>
      <span className="texto-suave">{descricao}</span>
    </Link>
  );
}

export function Atalhos({ children }: { children: React.ReactNode }) {
  return <div className="atalhos">{children}</div>;
}
