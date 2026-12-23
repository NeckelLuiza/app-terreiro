import { useNavigate } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { confirmar } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import { Formulario, type Campo } from '../../../componentes/formulario/Formulario';
import { banco, sair, salvarConfiguracao, useCasa } from '../../../dados/casa';
import type { ConfiguracaoDaCasa } from '../../../dados/tipos';
import { primeiroMesCobrado } from '../../../regras/mensalidades';
import { baixarArquivo } from '../../../utilitarios/aparelho';
import { avisar } from '../../../utilitarios/aviso';
import { hoje } from '../../../utilitarios/datas';
import { escolherPlanilha } from '../filhos/importarPlanilha';
import { TiposDeEvento } from './TiposDeEvento';

type DadosDaCasaNoFormulario = Omit<ConfiguracaoDaCasa, 'id' | 'tiposDeEvento'>;
const CAMPOS: Campo<DadosDaCasaNoFormulario>[] = [
  { nome: 'nome', rotulo: 'Nome do terreiro', obrigatorio: true, larguraToda: true },
  { nome: 'dirigente', rotulo: 'Dirigente (aparece na saudação do início)', larguraToda: true, exemplo: 'Ex.: Pai João de Ogum' },
  { nome: 'mensalidade', rotulo: 'Mensalidade padrão (R$)', tipo: 'number', minimo: 0, obrigatorio: true },
  { nome: 'diaVencimento', rotulo: 'Dia de vencimento', tipo: 'number', minimo: 1, maximo: 28, obrigatorio: true },
  { nome: 'cobrarDesde', rotulo: 'Cobrar mensalidades a partir de', tipo: 'month', obrigatorio: true },
  { nome: 'diasSumido', rotulo: 'Considerar "sumido" após (dias)', tipo: 'number', minimo: 7, obrigatorio: true },
];

export function Ajustes() {
  const { dados } = useCasa();
  const navegar = useNavigate();

  async function baixarCopia() {
    try {
      const tudo = JSON.stringify(await banco().lerTudo(), null, 1);
      baixarArquivo(`terreiro-${hoje()}.json`, new Blob([tudo], { type: 'application/json' }));
    } catch (erro) {
      console.warn(erro);
      avisar('Não foi possível baixar. Confira a internet.');
    }
  }

  return (
    <Tela icone="ajustes" titulo="Ajustes da casa">
      <Cartao titulo="Dados da casa">
        <Formulario
          campos={CAMPOS}
          valores={{ ...dados.configuracao, cobrarDesde: primeiroMesCobrado(dados) }}
          textoDoBotao="Salvar ajustes"
          aoSalvar={async (novos) => (await salvarConfiguracao(novos)) && avisar('Ajustes salvos')}
        />
      </Cartao>
      <TiposDeEvento />
      <Cartao titulo="Dados e conta">
        <div className="linha">
          <Botao tipo="neutro" onClick={() => escolherPlanilha(() => navegar('/filhos'))}>Importar filhos (CSV)</Botao>
          <Botao tipo="neutro" onClick={baixarCopia}>Baixar cópia dos dados</Botao>
          <Botao tipo="perigo" onClick={() => confirmar('Sair da administração neste aparelho?', sair, 'Sair')}>Sair deste aparelho</Botao>
        </div>
        <p className="texto-suave">
          Baixe uma cópia de vez em quando e guarde num lugar seguro: ela tem dados pessoais. As fotos não vão nessa cópia.
        </p>
      </Cartao>
    </Tela>
  );
}
