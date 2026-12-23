import { useState, type ComponentType } from 'react';
import { useParams } from 'react-router-dom';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Filtros } from '../../../componentes/basicos/Filtros';
import { Tela, TelaNaoEncontrada } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import type { Filho } from '../../../dados/tipos';
import { linkDoWhatsApp } from '../../../regras/acesso';
import { jaEntrouNoApp, ultimaPresenca } from '../../../regras/filhos';
import { quantoDeveEmHomenagens } from '../../../regras/homenagens';
import { mesesAtrasados, valorDaMensalidade } from '../../../regras/mensalidades';
import { dataCurta, diasDesde } from '../../../utilitarios/datas';
import { reais } from '../../../utilitarios/textos';
import { AbaDados } from './abas/AbaDados';
import { AbaHistorico } from './abas/AbaHistorico';
import { AbaHomenagens } from './abas/AbaHomenagens';
import { AbaMensalidades } from './abas/AbaMensalidades';
import { AbaPresencas } from './abas/AbaPresencas';

const VOLTAR = { para: '/filhos', nome: 'Todos os filhos' };
const ABAS = {
  dados: 'Dados',
  mensalidades: 'Mensalidades',
  homenagens: 'Homenagens',
  historico: 'Histórico',
  presencas: 'Presenças',
};
const CONTEUDO: Record<keyof typeof ABAS, ComponentType<{ filho: Filho }>> = {
  dados: AbaDados,
  mensalidades: AbaMensalidades,
  homenagens: AbaHomenagens,
  historico: AbaHistorico,
  presencas: AbaPresencas,
};

export function FichaDoFilho() {
  const { id } = useParams();
  const { dados } = useCasa();
  const [aba, setAba] = useState<keyof typeof ABAS>('dados');
  const filho = dados.filhos.find((f) => f.id === id);
  if (!filho) return <TelaNaoEncontrada icone="filhos" titulo="Filhos" voltar={VOLTAR} mensagem="Cadastro não encontrado." />;

  const Conteudo = CONTEUDO[aba];
  return (
    <Tela icone="filhos" titulo={filho.nome} voltar={VOLTAR}>
      <Cartao>
        <div className="pilha">
          <Resumo filho={filho} />
          <Filtros opcoes={ABAS} escolhido={aba} aoEscolher={setAba} />
        </div>
      </Cartao>
      <Conteudo key={filho.id} filho={filho} />
    </Tela>
  );
}

function Resumo({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const atrasados = mesesAtrasados(dados, filho).length;
  const homenagens = quantoDeveEmHomenagens(dados, filho);
  const ultima = ultimaPresenca(dados, filho.id);
  const emDia = <b className="texto-bom">em dia ✓</b>;
  return (
    <div className="texto-suave">
      <div>
        Mensalidade: {atrasados
          ? <b className="texto-ruim">{atrasados} em atraso ({reais(atrasados * valorDaMensalidade(dados, filho))})</b>
          : emDia}
        {' · '}Homenagens: {homenagens ? <b className="texto-ruim">deve {reais(homenagens)}</b> : emDia}
      </div>
      <div>
        Última presença: {ultima ? `${dataCurta(ultima)} (${diasDesde(ultima)} dias)` : 'sem registro'}
        {' · '}App: {jaEntrouNoApp(dados, filho.id) ? <b className="texto-bom">com acesso</b> : 'sem acesso'}
        {filho.telefone && <> · <a className="link-discreto" href={linkDoWhatsApp(filho.telefone)}>{filho.telefone}</a></>}
      </div>
    </div>
  );
}
