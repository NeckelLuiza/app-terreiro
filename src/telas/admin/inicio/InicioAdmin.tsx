import { Link } from 'react-router-dom';
import { CaixaDeData } from '../../../componentes/basicos/CaixaDeData';
import { Cartao, CartaoLink } from '../../../componentes/basicos/Cartao';
import { Bolinha, Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { Indicador, Indicadores } from '../../../componentes/basicos/Indicador';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { TelaDeBoasVindas } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import { itensParaRepor } from '../../../regras/estoque';
import { corDoTipo, proximosEventos, quantosConfirmaram } from '../../../regras/eventos';
import { aniversariantesDoMes, estaSumido, filhosAtivos, temPresencas, ultimaPresenca } from '../../../regras/filhos';
import { resumoDoMes } from '../../../regras/financeiro';
import { proximasHomenagens, resumoDasContribuicoes, resumoDosItens, totalEmAberto } from '../../../regras/homenagens';
import { totalAtrasado } from '../../../regras/mensalidades';
import { anoAtual, dataCurta, dataLonga, diasDesde, hoje, mesAtual, MESES, saudacao } from '../../../utilitarios/datas';
import { plural, reais } from '../../../utilitarios/textos';
import { PrimeirosPassos } from './PrimeirosPassos';

export function InicioAdmin() {
  const { dados } = useCasa();
  const { nome, dirigente } = dados.configuracao;
  if (!dados.filhos.length) return <PrimeirosPassos />;
  return (
    <TelaDeBoasVindas
      acima={nome}
      titulo={<>{saudacao()}{dirigente && <>,<i>{dirigente}</i></>}</>}
      abaixo={dataLonga(hoje())}
    >
      <Resumo />
      <Homenagens />
      <ProximosNaAgenda />
      <div className="grade">
        <Sumidos />
        <Aniversariantes />
        <EstoqueParaRepor />
      </div>
    </TelaDeBoasVindas>
  );
}

const sumidosDaCasa = (dados: Parameters<typeof filhosAtivos>[0]) => filhosAtivos(dados).filter((f) => estaSumido(dados, f));

function Resumo() {
  const { dados } = useCasa();
  const sumidos = sumidosDaCasa(dados).length;
  const atrasado = totalAtrasado(dados);
  const mes = resumoDoMes(dados, mesAtual());
  return (
    <Indicadores>
      <Indicador
        para="/filhos?filtro=sumidos"
        cor="var(--terra)"
        valor={sumidos}
        legenda={`${plural(sumidos, 'filho sumido', 'filhos sumidos')} (+${dados.configuracao.diasSumido} dias sem presença)`}
      />
      <Indicador
        para="/mensalidades"
        valor={reais(atrasado.valor)}
        legenda={`${atrasado.filhos} ${plural(atrasado.filhos, 'filho', 'filhos')} com mensalidade atrasada`}
      />
      <Indicador para="/homenagens" cor="var(--lilas)" valor={reais(totalEmAberto(dados))} legenda="a receber das homenagens" />
      <Indicador
        para="/financeiro"
        cor="var(--mata)"
        valor={<span className={mes.saldo < 0 ? 'texto-ruim' : undefined}>{reais(mes.saldo)}</span>}
        legenda={`saldo de ${MESES[Number(mesAtual().slice(5)) - 1]} (entrou ${reais(mes.entrou)})`}
      />
    </Indicadores>
  );
}

function Homenagens() {
  const { dados } = useCasa();
  const homenagens = proximasHomenagens(dados).slice(0, 3);
  if (!homenagens.length) return null;
  return (
    <>
      <h2 className="titulo-de-secao">Próximas homenagens</h2>
      <div className="grade">
        {homenagens.map((h) => {
          const itens = resumoDosItens(dados, h);
          const { pagaram, ativos } = resumoDasContribuicoes(dados, h);
          return (
            <CartaoLink key={h.id} para={`/homenagens/${h.id}`}>
              <div className="linha linha-fixa">
                <CaixaDeData data={h.data} />
                <div className="cresce">
                  <b>{h.nome}</b>
                  <div className="texto-suave">
                    {itens.total ? `${itens.garantidos} de ${itens.total} itens garantidos` : 'sem lista de itens'} · {pagaram} de {ativos} pagaram
                  </div>
                </div>
                <span className="texto-suave">›</span>
              </div>
            </CartaoLink>
          );
        })}
      </div>
    </>
  );
}

function ProximosNaAgenda() {
  const { dados } = useCasa();
  const eventos = proximosEventos(dados).slice(0, 5);
  return (
    <>
      <h2 className="titulo-de-secao">Próximos na agenda</h2>
      {!eventos.length && <Vazio>Nenhum evento marcado. <Link to="/calendario">Abrir o calendário</Link></Vazio>}
      {eventos.length > 0 && (
        <Lista emCartao>
          {eventos.map((e) => {
            const vao = quantosConfirmaram(dados, e);
            return (
              <li key={e.id}>
                <Link className="link-discreto linha linha-fixa cresce" to={`/calendario?dia=${e.data}`}>
                  <CaixaDeData data={e.data} />
                  <div className="cresce">
                    <b>{e.titulo}</b>
                    <div className="texto-suave">
                      <Bolinha cor={corDoTipo(dados, e.tipo)} /> {[e.tipo, e.hora, vao > 0 && `${vao} confirmaram`].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <span className="texto-suave">›</span>
                </Link>
              </li>
            );
          })}
        </Lista>
      )}
    </>
  );
}

function Sumidos() {
  const { dados } = useCasa();
  const sumidos = sumidosDaCasa(dados);
  return (
    <Cartao titulo="Sumidos" aoLado={<Link to="/filhos?filtro=sumidos">ver todos</Link>}>
      {!sumidos.length && (
        <span className="texto-suave">
          {temPresencas(dados)
            ? 'Todo mundo tem aparecido. Axé!'
            : 'Marque a presença nas giras pelo calendário (ou deixe os filhos marcarem pelo app) para acompanhar quem está sumido.'}
        </span>
      )}
      <Lista>
        {sumidos.slice(0, 6).map((f) => {
          const ultima = ultimaPresenca(dados, f.id);
          return (
            <li key={f.id}>
              <Link className="link-discreto cresce" to={`/filhos/${f.id}`}>
                <b>{f.nome}</b>
                <div className="texto-suave">
                  {ultima ? `Última presença ${dataCurta(ultima)} (${diasDesde(ultima)} dias)` : 'Sem presença registrada'}
                </div>
              </Link>
            </li>
          );
        })}
      </Lista>
    </Cartao>
  );
}

function Aniversariantes() {
  const aniversariantes = aniversariantesDoMes(useCasa().dados);
  return (
    <Cartao titulo="Aniversariantes do mês">
      {!aniversariantes.length && (
        <span className="texto-suave">Ninguém faz aniversário este mês, ou as datas de nascimento ainda não foram preenchidas.</span>
      )}
      <Lista>
        {aniversariantes.map((f) => (
          <li key={f.id}>
            <CaixaDeData data={`${anoAtual()}${f.nascimento!.slice(4)}`} />
            <Link className="link-discreto cresce" to={`/filhos/${f.id}`}><b>{f.nome}</b></Link>
          </li>
        ))}
      </Lista>
    </Cartao>
  );
}

function EstoqueParaRepor() {
  const itens = itensParaRepor(useCasa().dados);
  if (!itens.length) return null;
  return (
    <Cartao titulo="Estoque para repor" aoLado={<Link to="/estoque">abrir</Link>}>
      <Lista>
        {itens.slice(0, 6).map((i) => (
          <li key={i.id}><span className="cresce">{i.nome}</span><Etiqueta cor="ruim">{i.quantidade} {i.unidade}</Etiqueta></li>
        ))}
      </Lista>
    </Cartao>
  );
}
