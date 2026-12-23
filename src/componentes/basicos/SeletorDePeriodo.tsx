import { nomeDoMes, somarMeses } from '../../utilitarios/datas';
import './SeletorDePeriodo.css';

interface Props {
  nome: string;
  unidade: 'mês' | 'ano';
  aoMudar: (passo: 1 | -1) => void;
}

function Seletor({ nome, unidade, aoMudar }: Props) {
  return (
    <div className="seletor-de-periodo">
      <button type="button" aria-label={`${unidade} anterior`} onClick={() => aoMudar(-1)}>‹</button>
      <b>{nome}</b>
      <button type="button" aria-label={`próximo ${unidade}`} onClick={() => aoMudar(1)}>›</button>
    </div>
  );
}

export function SeletorDeMes({ mes, aoMudar }: { mes: string; aoMudar: (mes: string) => void }) {
  return <Seletor nome={nomeDoMes(mes)} unidade="mês" aoMudar={(passo) => aoMudar(somarMeses(mes, passo))} />;
}

export function SeletorDeAno({ ano, aoMudar }: { ano: number; aoMudar: (ano: number) => void }) {
  return <Seletor nome={String(ano)} unidade="ano" aoMudar={(passo) => aoMudar(ano + passo)} />;
}
