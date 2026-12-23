import { lerData, MESES } from '../../utilitarios/datas';
import './CaixaDeData.css';

/** Dia grande com o mês embaixo, no começo das linhas de lista. */
export function CaixaDeData({ data }: { data?: string }) {
  if (!data) return <div className="caixa-de-data">—</div>;
  const dia = lerData(data);
  return (
    <div className="caixa-de-data">
      <b>{dia.getDate()}</b>
      <small>{MESES[dia.getMonth()]}</small>
    </div>
  );
}
