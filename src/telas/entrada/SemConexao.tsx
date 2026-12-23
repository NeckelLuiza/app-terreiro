import { Botao } from '../../componentes/basicos/Botao';
import { Cartao } from '../../componentes/basicos/Cartao';
import { TelaDeBoasVindas } from '../../componentes/estrutura/Tela';
import { iniciar } from '../../dados/casa';
import './Entrar.css';

export function SemConexao() {
  return (
    <div className="entrada-no-app">
      <TelaDeBoasVindas titulo="Sem conexão" abaixo="Não consegui falar com a casa">
        <Cartao>
          <p>Confira se a internet do celular está ligada e tente de novo.</p>
          <Botao larguraToda onClick={iniciar}>Tentar de novo</Botao>
        </Cartao>
      </TelaDeBoasVindas>
    </div>
  );
}
