import { useNavigate } from 'react-router-dom';
import { Botao } from '../../../../componentes/basicos/Botao';
import { Cartao } from '../../../../componentes/basicos/Cartao';
import { confirmar } from '../../../../componentes/dialogo/dialogos';
import { Formulario } from '../../../../componentes/formulario/Formulario';
import { excluir, salvar, tirarAcesso, useCasa } from '../../../../dados/casa';
import type { Filho } from '../../../../dados/tipos';
import { acessoDe } from '../../../../regras/filhos';
import { avisar } from '../../../../utilitarios/aviso';
import { CAMPOS_DO_FILHO } from '../camposDoFilho';

export function AbaDados({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const navegar = useNavigate();

  const excluirCadastro = () =>
    confirmar('Excluir o cadastro deste filho? Pagamentos já registrados continuam no financeiro.', async () => {
      const tinhaAcesso = acessoDe(dados, filho.id);
      if (!(await excluir('filhos', filho.id))) return;
      navegar('/filhos');
      if (tinhaAcesso) await tirarAcesso(filho.id).catch(console.warn);
    });

  return (
    <Cartao titulo="Dados do filho">
      <Formulario
        campos={CAMPOS_DO_FILHO}
        valores={filho}
        textoDoBotao="Salvar dados"
        aoSalvar={async (novos) => (await salvar('filhos', { ...filho, ...novos })) && avisar('Dados salvos')}
        outrosBotoes={
          <span className="empurra-para-esquerda"><Botao tipo="perigo" onClick={excluirCadastro}>Excluir cadastro</Botao></span>
        }
      />
    </Cartao>
  );
}
