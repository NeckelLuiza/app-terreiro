import { Link, useNavigate } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { TelaDeBoasVindas } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import { saudacao } from '../../../utilitarios/datas';
import { escolherPlanilha } from '../filhos/importarPlanilha';
import { cadastrarFilho } from '../filhos/cadastrarFilho';

/** Início enquanto a casa não tem nenhum filho cadastrado. */
export function PrimeirosPassos() {
  const { nome } = useCasa().dados.configuracao;
  const navegar = useNavigate();
  return (
    <TelaDeBoasVindas acima={nome} titulo={`${saudacao()}!`} abaixo="Vamos preparar a casa">
      <Cartao titulo="Primeiros passos">
        <ol>
          <li>Cadastre os filhos: importe a planilha ou adicione um por um.</li>
          <li>Confira os dados da casa em <Link to="/ajustes">Ajustes</Link>.</li>
          <li>Marque as próximas giras no <Link to="/calendario">Calendário</Link>.</li>
          <li>Envie o link de cada filho em <Link to="/acesso">Acesso dos filhos</Link>.</li>
        </ol>
        <div className="linha">
          <Botao onClick={() => escolherPlanilha(() => navegar('/filhos'))}>Importar planilha (CSV)</Botao>
          <Botao tipo="neutro" onClick={() => cadastrarFilho((id) => navegar(`/filhos/${id}`))}>+ Cadastrar um filho</Botao>
        </div>
      </Cartao>
    </TelaDeBoasVindas>
  );
}
