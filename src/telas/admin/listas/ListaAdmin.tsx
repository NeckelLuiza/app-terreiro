import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { abrirFormulario, confirmar, copiarTexto } from '../../../componentes/dialogo/dialogos';
import { Tela, TelaNaoEncontrada } from '../../../componentes/estrutura/Tela';
import { SecaoDeFotos } from '../../../componentes/fotos/SecaoDeFotos';
import { excluir, salvar, useCasa } from '../../../dados/casa';
import { ENTIDADES, ORIXAS } from '../../../dados/opcoes';
import type { ListaDeObrigacao } from '../../../dados/tipos';
import { nomeDoFilho } from '../../../regras/filhos';
import { textoDaLista } from '../../../regras/listas';
import { avisar } from '../../../utilitarios/aviso';
import { dataCurta } from '../../../utilitarios/datas';
import { novoId } from '../../../utilitarios/textos';
import { BlocoDaLista } from './BlocoDaLista';
import { camposDaLista, type DadosDaLista } from './camposDaLista';

const VOLTAR = { para: '/listas', nome: 'Todas as listas' };
const SUGESTOES_DE_BLOCO = [...new Set([...ORIXAS.slice(1), ...ENTIDADES])];

export function ListaAdmin() {
  const { id } = useParams();
  const { dados } = useCasa();
  const navegar = useNavigate();
  const lista = dados.listas.find((l) => l.id === id);
  if (!lista) return <TelaNaoEncontrada icone="listas" titulo="Listas de obrigação" voltar={VOLTAR} mensagem="Lista não encontrada." />;
  const dono = lista.filho ? nomeDoFilho(dados, lista.filho) : 'Casa toda';

  async function baixarPdf() {
    try {
      const { baixarPdfDaLista } = await import('./pdfDaLista'); // pesado: só carrega quando alguém pede
      baixarPdfDaLista(dados.configuracao.nome, lista!, dono);
    } catch (erro) {
      console.warn(erro);
      avisar('Não foi possível gerar o PDF agora');
    }
  }

  const editar = () =>
    abrirFormulario<DadosDaLista>({
      titulo: 'Dados da lista',
      campos: camposDaLista(dados),
      valores: lista,
      aoSalvar: (novos) => salvar('listas', { ...lista, ...novos }),
    });

  const duplicar = () =>
    abrirFormulario<DadosDaLista>({
      titulo: 'Duplicar lista',
      campos: camposDaLista(dados),
      valores: { ...lista, data: '' },
      aoSalvar: async (novos) => {
        const blocos = lista.blocos.map((bloco) => ({
          ...bloco,
          id: novoId(),
          itens: bloco.itens.map((item) => ({ ...item, id: novoId(), separado: false })),
        }));
        const novaLista = await salvar('listas', { ...novos, blocos });
        if (novaLista) navegar(`/listas/${novaLista}`);
        return novaLista;
      },
    });

  const excluirLista = () =>
    confirmar('Excluir esta lista?', async () => {
      if (await excluir('listas', lista.id)) navegar('/listas');
    });

  return (
    <Tela icone="listas" titulo={lista.titulo} voltar={VOLTAR}>
      <Cartao>
        <p><b>Filho(a):</b> {dono}{lista.data && <> · <b>Data:</b> {dataCurta(lista.data)}</>}</p>
        <div className="linha">
          <Botao onClick={baixarPdf}>Baixar PDF</Botao>
          <Botao tipo="neutro" onClick={() => copiarTexto(textoDaLista(dados, lista, dono))}>Copiar texto</Botao>
          <Botao tipo="neutro" onClick={editar}>Editar dados</Botao>
          <Botao tipo="neutro" onClick={duplicar}>Duplicar</Botao>
        </div>
        <p className="texto-suave">
          A caixinha marca o que a casa já separou. Os nomes em verde são dos filhos que marcaram pelo app que vão levar.
        </p>
      </Cartao>
      {lista.blocos.map((bloco) => <BlocoDaLista key={bloco.id} lista={lista} bloco={bloco} />)}
      <NovoBloco lista={lista} />
      <SecaoDeFotos album="obrigacao" referencia={lista.id} />
      <div><Botao tipo="perigo" onClick={excluirLista}>Excluir lista</Botao></div>
    </Tela>
  );
}

function NovoBloco({ lista }: { lista: ListaDeObrigacao }) {
  async function adicionar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const nome = String(new FormData(formulario).get('nome')).trim();
    if (nome && (await salvar('listas', { ...lista, blocos: [...lista.blocos, { id: novoId(), nome, itens: [] }] }))) formulario.reset();
  }
  return (
    <Cartao>
      <form className="linha" onSubmit={adicionar}>
        <input
          className="entrada cresce"
          name="nome"
          list="sugestoes-de-bloco"
          placeholder="Novo bloco: orixá ou entidade (ex.: Iemanjá)"
          aria-label="Novo bloco"
          required
        />
        <datalist id="sugestoes-de-bloco">{SUGESTOES_DE_BLOCO.map((s) => <option key={s} value={s} />)}</datalist>
        <Botao type="submit" tipo="azul">+ Bloco</Botao>
      </form>
    </Cartao>
  );
}
