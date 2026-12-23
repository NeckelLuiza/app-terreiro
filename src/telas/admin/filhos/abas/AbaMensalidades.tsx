import { useState } from 'react';
import { Cartao } from '../../../../componentes/basicos/Cartao';
import { SeletorDeAno } from '../../../../componentes/basicos/SeletorDePeriodo';
import { useCasa } from '../../../../dados/casa';
import type { Filho } from '../../../../dados/tipos';
import { mesesAtrasados, pagamentoDe, primeiroMesCobrado, valorDaMensalidade } from '../../../../regras/mensalidades';
import { anoAtual, doisDigitos, MESES } from '../../../../utilitarios/datas';
import { reais } from '../../../../utilitarios/textos';
import { alternarMensalidade } from '../../mensalidades/alternarMensalidade';
import './AbaMensalidades.css';

export function AbaMensalidades({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const [ano, setAno] = useState(anoAtual());
  const atrasados = mesesAtrasados(dados, filho);

  function situacao(mes: string) {
    const pagamento = pagamentoDe(dados, filho.id, mes);
    if (pagamento) return { classe: 'mes-pago', texto: `✓ ${reais(pagamento.valor)}` };
    if (atrasados.includes(mes)) return { classe: 'mes-atrasado', texto: 'Atrasada' };
    return { classe: 'mes-sem-cobranca', texto: mes < primeiroMesCobrado(dados) ? '—' : 'A vencer' };
  }

  return (
    <Cartao titulo="Mensalidades" aoLado={<SeletorDeAno ano={ano} aoMudar={setAno} />}>
      <p className="texto-suave">
        Valor: {reais(valorDaMensalidade(dados, filho))} por mês. Toque no mês para marcar ou desmarcar o pagamento.
      </p>
      <div className="meses">
        {MESES.map((nome, i) => {
          const mes = `${ano}-${doisDigitos(i + 1)}`;
          const { classe, texto } = situacao(mes);
          return (
            <button key={mes} type="button" className={classe} onClick={() => alternarMensalidade(filho, mes)}>
              <b>{nome}</b>
              {texto}
            </button>
          );
        })}
      </div>
    </Cartao>
  );
}
