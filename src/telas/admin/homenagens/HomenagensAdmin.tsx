import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarraDeProgresso } from '../../../componentes/basicos/BarraDeProgresso';
import { Botao } from '../../../componentes/basicos/Botao';
import { CaixaDeData } from '../../../componentes/basicos/CaixaDeData';
import { CartaoLink } from '../../../componentes/basicos/Cartao';
import { Indicador, Indicadores } from '../../../componentes/basicos/Indicador';
import { Vazio } from '../../../componentes/basicos/Lista';
import { SeletorDeAno } from '../../../componentes/basicos/SeletorDePeriodo';
import { abrirFormulario } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import { salvar, useCasa } from '../../../dados/casa';
import type { Homenagem } from '../../../dados/tipos';
import { homenagensDoAno, resumoDasContribuicoes, resumoDosItens } from '../../../regras/homenagens';
import { anoAtual } from '../../../utilitarios/datas';
import { reais } from '../../../utilitarios/textos';
import { CAMPOS_DA_HOMENAGEM, type DadosDaHomenagem } from './formularioDeHomenagem';

export function HomenagensAdmin() {
  const { dados } = useCasa();
  const navegar = useNavigate();
  const [ano, setAno] = useState(anoAtual());
  const homenagens = homenagensDoAno(dados, ano);
  const resumos = homenagens.map((h) => resumoDasContribuicoes(dados, h));

  const nova = () =>
    abrirFormulario<DadosDaHomenagem>({
      titulo: 'Nova homenagem',
      campos: CAMPOS_DA_HOMENAGEM,
      valores: { valor: dados.configuracao.mensalidade },
      aoSalvar: async (homenagem) => {
        const id = await salvar('homenagens', homenagem);
        if (id) navegar(`/homenagens/${id}`);
        return id;
      },
    });

  return (
    <Tela
      icone="homenagens"
      titulo="Homenagens"
      acoes={<><SeletorDeAno ano={ano} aoMudar={setAno} /><Botao tipo="claro" onClick={nova}>+ Nova</Botao></>}
    >
      <Indicadores>
        <Indicador destaque valor={reais(resumos.reduce((t, r) => t + r.recebido, 0))} legenda={`arrecadado em ${ano}`} />
        <Indicador cor="var(--lilas)" valor={reais(resumos.reduce((t, r) => t + r.emAberto, 0))} legenda="em aberto" />
        <Indicador valor={homenagens.length} legenda="homenagens no ano" />
      </Indicadores>
      {homenagens.length ? (
        <div className="grade">{homenagens.map((h) => <Resumo key={h.id} homenagem={h} />)}</div>
      ) : (
        <Vazio>
          Nenhuma homenagem cadastrada em {ano}. Cadastre as homenagens do ano (ex.: Iemanjá, Ogum, Pretos Velhos) com a
          contribuição sugerida e a lista do que cada uma precisa.
        </Vazio>
      )}
    </Tela>
  );
}

function Resumo({ homenagem }: { homenagem: Homenagem }) {
  const { dados } = useCasa();
  const contribuicoes = resumoDasContribuicoes(dados, homenagem);
  const itens = resumoDosItens(dados, homenagem);
  return (
    <CartaoLink para={`/homenagens/${homenagem.id}`}>
      <div className="linha linha-fixa">
        <CaixaDeData data={homenagem.data} />
        <div className="cresce">
          <b className="titulo-medio">{homenagem.nome}</b>
          <span className="texto-suave">{reais(homenagem.valor)} sugerido por filho</span>
        </div>
        <span className="texto-suave">›</span>
      </div>
      <BarraDeProgresso feito={contribuicoes.pagaram} total={contribuicoes.ativos} />
      <div className="texto-suave">{contribuicoes.pagaram} de {contribuicoes.ativos} pagaram · {reais(contribuicoes.recebido)}</div>
      <BarraDeProgresso feito={itens.garantidos} total={itens.total} cor="var(--mar)" />
      <div className="texto-suave">{itens.total ? `${itens.garantidos} de ${itens.total} itens garantidos` : 'nenhum item cadastrado'}</div>
    </CartaoLink>
  );
}
