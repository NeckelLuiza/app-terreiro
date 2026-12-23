import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Busca, Filtros } from '../../../componentes/basicos/Filtros';
import { Indicador, Indicadores } from '../../../componentes/basicos/Indicador';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { SeletorDeMes } from '../../../componentes/basicos/SeletorDePeriodo';
import { copiarTexto } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import type { Filho } from '../../../dados/tipos';
import { filhosAtivos } from '../../../regras/filhos';
import { resumoDoMes } from '../../../regras/financeiro';
import { mesesAtrasados, pagamentoDe, primeiroMesCobrado, totalAtrasado, valorDaMensalidade } from '../../../regras/mensalidades';
import { avisar } from '../../../utilitarios/aviso';
import { dataCurta, mesAtual, nomeDoMes } from '../../../utilitarios/datas';
import { contem, plural, reais } from '../../../utilitarios/textos';
import { alternarMensalidade } from './alternarMensalidade';

const FILTROS = { todos: 'Todos', pendentes: 'Pendentes', pagos: 'Pagos' };

export function Mensalidades() {
  const { dados } = useCasa();
  const [mes, setMes] = useState(mesAtual());
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<keyof typeof FILTROS>('todos');

  const { configuracao } = dados;
  const ativos = filhosAtivos(dados);
  const pendentes = ativos.filter((f) => !pagamentoDe(dados, f.id, mes));
  const pagos = ativos.filter((f) => pagamentoDe(dados, f.id, mes));
  const faltaReceber = pendentes.reduce((total, f) => total + valorDaMensalidade(dados, f), 0);
  const atrasado = totalAtrasado(dados);
  const visiveis = { todos: ativos, pendentes, pagos }[filtro].filter((f) => contem(f.nome, busca));

  function copiarPendentes() {
    if (!pendentes.length) return avisar('Nenhuma pendência neste mês');
    const nomes = pendentes.map((f) => `• ${f.nome} — ${reais(valorDaMensalidade(dados, f))}`);
    copiarTexto(`Mensalidades pendentes — ${nomeDoMes(mes)}\n${configuracao.nome}\n\n${nomes.join('\n')}`);
  }

  return (
    <Tela icone="mensalidades" titulo="Mensalidades" acoes={<SeletorDeMes mes={mes} aoMudar={setMes} />}>
      <Indicadores>
        <Indicador destaque valor={`${pagos.length} de ${ativos.length}`} legenda={`pagaram em ${nomeDoMes(mes)}`} />
        <Indicador cor="var(--bom)" valor={reais(resumoDoMes(dados, mes).mensalidades)} legenda="recebido no mês" />
        <Indicador valor={reais(faltaReceber)} legenda="falta receber no mês" />
        <Indicador
          cor="var(--ruim)"
          valor={reais(atrasado.valor)}
          legenda={`atrasado no total (${atrasado.filhos} ${plural(atrasado.filhos, 'filho', 'filhos')})`}
        />
      </Indicadores>
      <Cartao>
        <div className="pilha">
          <div className="linha">
            <Busca valor={busca} aoMudar={setBusca} rotulo="Buscar filho" />
            <Botao tipo="neutro" onClick={copiarPendentes}>Copiar pendentes</Botao>
          </div>
          <Filtros opcoes={FILTROS} escolhido={filtro} aoEscolher={setFiltro} />
          <span className="texto-suave">
            Vencimento dia {configuracao.diaVencimento} · valor padrão {reais(configuracao.mensalidade)} · cobrando desde{' '}
            {nomeDoMes(primeiroMesCobrado(dados))}
          </span>
        </div>
      </Cartao>
      {visiveis.length ? (
        <Lista emCartao>{visiveis.map((f) => <LinhaDoFilho key={f.id} filho={f} mes={mes} />)}</Lista>
      ) : (
        <Vazio>Ninguém nesse filtro.</Vazio>
      )}
    </Tela>
  );
}

function LinhaDoFilho({ filho, mes }: { filho: Filho; mes: string }) {
  const { dados } = useCasa();
  const pagamento = pagamentoDe(dados, filho.id, mes);
  const atrasados = mesesAtrasados(dados, filho).length;
  return (
    <li>
      <Link className="link-discreto cresce" to={`/filhos/${filho.id}`}>
        <b>{filho.nome}</b>
        <div className="texto-suave">
          {pagamento ? `Pago em ${dataCurta(pagamento.data)}` : reais(valorDaMensalidade(dados, filho))}
          {atrasados > 0 && <> · <span className="texto-ruim">{atrasados} {plural(atrasados, 'mês', 'meses')} em atraso</span></>}
        </div>
      </Link>
      <Botao tipo={pagamento ? 'feito' : 'neutro'} pequeno aria-pressed={!!pagamento} onClick={() => alternarMensalidade(filho, mes)}>
        {pagamento ? '✓ Pago' : 'Marcar pago'}
      </Botao>
    </li>
  );
}
