import { avisar } from '../../utilitarios/aviso';
import { Botao } from '../basicos/Botao';
import { Formulario, type PropsDoFormulario } from '../formulario/Formulario';
import { abrirDialogo, fecharDialogo } from './Dialogo';

/** Janelas prontas: formulário, confirmação e cópia de texto. */

interface OpcoesDoFormulario<T> extends Pick<PropsDoFormulario<T>, 'campos' | 'valores' | 'aoSalvar'> {
  titulo: string;
  /** Se existir, mostra o botão "Excluir" (pede confirmação antes). */
  aoExcluir?: () => unknown;
}

export function abrirFormulario<T>({ titulo, campos, valores, aoSalvar, aoExcluir }: OpcoesDoFormulario<T>) {
  const salvar = async (novos: T) => {
    const resultado = await aoSalvar(novos);
    if (resultado !== null && resultado !== false) fecharDialogo();
  };
  const excluir = () => confirmar('Excluir este registro? Essa ação não pode ser desfeita.', aoExcluir!);
  abrirDialogo(
    <>
      <h2>{titulo}</h2>
      <Formulario
        campos={campos}
        valores={valores}
        aoSalvar={salvar}
        focarNoPrimeiro
        outrosBotoes={
          <>
            {aoExcluir && (
              <span className="empurra-para-esquerda">
                <Botao tipo="perigo" onClick={excluir}>Excluir</Botao>
              </span>
            )}
            <Botao tipo="neutro" onClick={fecharDialogo}>Cancelar</Botao>
          </>
        }
      />
    </>,
  );
}

export function confirmar(pergunta: string, aoConfirmar: () => unknown, textoDoBotao = 'Excluir') {
  const sim = () => {
    fecharDialogo();
    aoConfirmar();
  };
  abrirDialogo(
    <>
      <h2>Confirmar</h2>
      <p>{pergunta}</p>
      <div className="linha linha-fim dialogo-botoes">
        <Botao tipo="neutro" onClick={fecharDialogo}>Cancelar</Botao>
        <Botao tipo="perigo-cheio" onClick={sim}>{textoDoBotao}</Botao>
      </div>
    </>,
  );
}

/** Copia o texto; se o navegador não deixar, mostra para a pessoa copiar à mão. */
export async function copiarTexto(texto: string, mensagem = 'Lista copiada') {
  try {
    await navigator.clipboard.writeText(texto);
    avisar(mensagem);
  } catch {
    abrirDialogo(
      <>
        <h2>Copie o texto</h2>
        <textarea className="entrada dialogo-texto" readOnly value={texto} aria-label="Texto para copiar" />
        <div className="linha linha-fim dialogo-botoes">
          <Botao onClick={fecharDialogo}>Fechar</Botao>
        </div>
      </>,
    );
  }
}
