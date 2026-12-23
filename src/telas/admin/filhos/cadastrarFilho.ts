import { abrirFormulario } from '../../../componentes/dialogo/dialogos';
import { salvar } from '../../../dados/casa';
import { CAMPOS_DO_FILHO, FILHO_NOVO, type DadosDoFilho } from './camposDoFilho';

export const cadastrarFilho = (aoCadastrar: (id: string) => void) =>
  abrirFormulario<DadosDoFilho>({
    titulo: 'Novo filho da casa',
    campos: CAMPOS_DO_FILHO,
    valores: FILHO_NOVO,
    aoSalvar: async (filho) => {
      const id = await salvar('filhos', filho);
      if (id) aoCadastrar(id);
      return id;
    },
  });
