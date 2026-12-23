import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CaixaDeData } from '../../../../componentes/basicos/CaixaDeData';
import { Cartao } from '../../../../componentes/basicos/Cartao';
import { Lista } from '../../../../componentes/basicos/Lista';
import { SeletorDeAno } from '../../../../componentes/basicos/SeletorDePeriodo';
import { useCasa } from '../../../../dados/casa';
import type { Filho } from '../../../../dados/tipos';
import { homenagensDoAno } from '../../../../regras/homenagens';
import { anoAtual } from '../../../../utilitarios/datas';
import { reais } from '../../../../utilitarios/textos';
import { BotaoDeContribuicao, TextoDaPromessa } from '../../homenagens/Contribuicao';

export function AbaHomenagens({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const [ano, setAno] = useState(anoAtual());
  const homenagens = homenagensDoAno(dados, ano);
  return (
    <Cartao titulo="Homenagens" aoLado={<SeletorDeAno ano={ano} aoMudar={setAno} />}>
      {!homenagens.length && (
        <span className="texto-suave">Nenhuma homenagem cadastrada neste ano. <Link to="/homenagens">Cadastrar homenagens</Link></span>
      )}
      <Lista>
        {homenagens.map((h) => (
          <li key={h.id}>
            <CaixaDeData data={h.data} />
            <div className="cresce">
              <b>{h.nome}</b>
              <div className="texto-suave">Sugerido {reais(h.valor)}</div>
              <TextoDaPromessa homenagem={h} filho={filho} />
            </div>
            <BotaoDeContribuicao homenagem={h} filho={filho} />
          </li>
        ))}
      </Lista>
    </Cartao>
  );
}
