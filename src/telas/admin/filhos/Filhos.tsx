import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { Busca, Filtros } from '../../../componentes/basicos/Filtros';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { Tela } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import type { DadosDaCasa, Filho } from '../../../dados/tipos';
import { estaSumido, filhosAtivos, jaEntrouNoApp } from '../../../regras/filhos';
import { quantoDeveEmHomenagens } from '../../../regras/homenagens';
import { mesesAtrasados } from '../../../regras/mensalidades';
import { compararNomes, contem, iniciais, plural, reais } from '../../../utilitarios/textos';
import { cadastrarFilho } from './cadastrarFilho';
import './Filhos.css';

const FILTROS = {
  todos: 'Todos',
  devendo: 'Devendo',
  sumidos: 'Sumidos',
  app: 'Com acesso ao app',
  afastados: 'Afastados',
  desligados: 'Desligados',
};
type Filtro = keyof typeof FILTROS;

const passaNoFiltro: Record<Filtro, (dados: DadosDaCasa, filho: Filho) => boolean> = {
  todos: (_, f) => f.status !== 'Desligado',
  devendo: (dados, f) => mesesAtrasados(dados, f).length > 0 || quantoDeveEmHomenagens(dados, f) > 0,
  sumidos: estaSumido,
  app: (dados, f) => jaEntrouNoApp(dados, f.id),
  afastados: (_, f) => f.status === 'Afastado',
  desligados: (_, f) => f.status === 'Desligado',
};

/** O filtro fica no endereço ("?filtro=sumidos") para o Início poder abrir a tela já filtrada. */
export function Filhos() {
  const { dados } = useCasa();
  const navegar = useNavigate();
  const [busca, setBusca] = useState('');
  const [parametros, setParametros] = useSearchParams();
  const pedido = parametros.get('filtro') ?? '';
  const filtro: Filtro = pedido in FILTROS ? (pedido as Filtro) : 'todos';

  const filhos = dados.filhos
    .filter((f) => contem([f.nome, f.orixa, f.telefone, f.guias].join(' '), busca) && passaNoFiltro[filtro](dados, f))
    .sort(compararNomes);

  return (
    <Tela
      icone="filhos"
      titulo="Filhos"
      acoes={<Botao tipo="claro" onClick={() => cadastrarFilho((id) => navegar(`/filhos/${id}`))}>+ Novo</Botao>}
    >
      <Cartao>
        <div className="pilha">
          <Busca valor={busca} aoMudar={setBusca} rotulo="Buscar filho" />
          <Filtros opcoes={FILTROS} escolhido={filtro} aoEscolher={(novo) => setParametros({ filtro: novo }, { replace: true })} />
        </div>
      </Cartao>
      <span className="texto-suave">
        {filhos.length} {plural(filhos.length, 'pessoa', 'pessoas')} · {filhosAtivos(dados).length} ativos na casa
      </span>
      {filhos.length ? (
        <Lista emCartao>{filhos.map((f) => <LinhaDoFilho key={f.id} filho={f} />)}</Lista>
      ) : (
        <Vazio>{dados.filhos.length ? 'Ninguém nesse filtro.' : 'Nenhum filho cadastrado ainda.'}</Vazio>
      )}
    </Tela>
  );
}

function LinhaDoFilho({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const atrasados = mesesAtrasados(dados, filho).length;
  const homenagens = quantoDeveEmHomenagens(dados, filho);
  return (
    <li>
      <Link className="link-discreto linha linha-fixa cresce" to={`/filhos/${filho.id}`}>
        <div className="iniciais-do-filho">{iniciais(filho.nome)}</div>
        <div className="cresce">
          <b>{filho.nome}</b>
          <div className="linha etiquetas-do-filho">
            {filho.status !== 'Ativo' && <Etiqueta cor={filho.status === 'Afastado' ? 'alerta' : 'cinza'}>{filho.status}</Etiqueta>}
            {filho.status === 'Ativo' && (atrasados
              ? <Etiqueta cor="ruim">{atrasados} {plural(atrasados, 'mês', 'meses')} em atraso</Etiqueta>
              : <Etiqueta cor="boa">Mensalidade em dia</Etiqueta>)}
            {homenagens > 0 && <Etiqueta cor="alerta">Homenagens {reais(homenagens)}</Etiqueta>}
            {estaSumido(dados, filho) && <Etiqueta cor="ruim">Sumido</Etiqueta>}
            {jaEntrouNoApp(dados, filho.id) && <Etiqueta cor="azul">App</Etiqueta>}
          </div>
        </div>
        <span className="texto-suave">›</span>
      </Link>
    </li>
  );
}
