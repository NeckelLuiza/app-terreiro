import { useState, type ComponentType } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Filtros } from '../../../componentes/basicos/Filtros';
import { Indicador, Indicadores } from '../../../componentes/basicos/Indicador';
import { abrirFormulario, copiarTexto } from '../../../componentes/dialogo/dialogos';
import { Tela, TelaNaoEncontrada } from '../../../componentes/estrutura/Tela';
import { SecaoDeFotos } from '../../../componentes/fotos/SecaoDeFotos';
import { excluir, excluirVarios, salvar, useCasa } from '../../../dados/casa';
import type { Homenagem } from '../../../dados/tipos';
import { resumoDasContribuicoes, resumoDosItens, textoDeQuemLeva } from '../../../regras/homenagens';
import { dataCurta } from '../../../utilitarios/datas';
import { reais } from '../../../utilitarios/textos';
import { AbaContribuicoes } from './abas/AbaContribuicoes';
import { AbaItens } from './abas/AbaItens';
import { AbaPorFilho } from './abas/AbaPorFilho';
import { CAMPOS_DA_HOMENAGEM, type DadosDaHomenagem } from './formularioDeHomenagem';

const VOLTAR = { para: '/homenagens', nome: 'Todas as homenagens' };
const ABAS = { itens: 'Itens e quem leva', porFilho: 'Por filho', contribuicoes: 'Contribuições em R$' };
const CONTEUDO: Record<keyof typeof ABAS, ComponentType<{ homenagem: Homenagem }>> = {
  itens: AbaItens,
  porFilho: AbaPorFilho,
  contribuicoes: AbaContribuicoes,
};

export function HomenagemAdmin() {
  const { id } = useParams();
  const { dados } = useCasa();
  const navegar = useNavigate();
  const [aba, setAba] = useState<keyof typeof ABAS>('itens');
  const homenagem = dados.homenagens.find((h) => h.id === id);
  if (!homenagem) return <TelaNaoEncontrada icone="homenagens" titulo="Homenagens" voltar={VOLTAR} mensagem="Homenagem não encontrada." />;

  const contribuicoes = resumoDasContribuicoes(dados, homenagem);
  const itens = resumoDosItens(dados, homenagem);
  const Conteudo = CONTEUDO[aba];

  const editar = () =>
    abrirFormulario<DadosDaHomenagem>({
      titulo: 'Editar homenagem',
      campos: CAMPOS_DA_HOMENAGEM,
      valores: homenagem,
      aoSalvar: (novos) => salvar('homenagens', { ...homenagem, ...novos }),
      aoExcluir: async () => {
        const contribuicoesDela = dados.contribuicoes.filter((c) => c.homenagem === homenagem.id).map((c) => c.id);
        if (!(await excluirVarios('contribuicoes', contribuicoesDela))) return;
        if (await excluir('homenagens', homenagem.id)) navegar('/homenagens');
      },
    });

  return (
    <Tela icone="homenagens" titulo={homenagem.nome} voltar={VOLTAR} acoes={<Botao tipo="claro" onClick={editar}>Editar</Botao>}>
      <Indicadores>
        <Indicador destaque valor={`${itens.garantidos} de ${itens.total}`} legenda={`itens garantidos · ${dataCurta(homenagem.data)}`} />
        <Indicador
          cor="var(--mata)"
          valor={reais(contribuicoes.recebido)}
          legenda={`arrecadado (${contribuicoes.pagaram} de ${contribuicoes.ativos} pagaram)`}
        />
        <Indicador valor={reais(contribuicoes.prometido)} legenda={`prometido pelo app (${contribuicoes.prometeram})`} />
        <Indicador cor="var(--lilas)" valor={reais(contribuicoes.emAberto)} legenda={`em aberto · sugerido ${reais(homenagem.valor)}`} />
      </Indicadores>
      <Cartao>
        <div className="pilha">
          <div className="linha linha-separada">
            <Filtros opcoes={ABAS} escolhido={aba} aoEscolher={setAba} />
            <Botao tipo="neutro" pequeno onClick={() => copiarTexto(textoDeQuemLeva(dados, homenagem))}>Copiar quem leva o quê</Botao>
          </div>
          {homenagem.observacoes && <p className="texto-suave texto-livre">{homenagem.observacoes}</p>}
        </div>
      </Cartao>
      <Conteudo homenagem={homenagem} />
      <SecaoDeFotos album="homenagem" referencia={homenagem.id} />
    </Tela>
  );
}
