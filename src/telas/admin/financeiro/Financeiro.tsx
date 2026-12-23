import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BarraDeProgresso } from '../../../componentes/basicos/BarraDeProgresso';
import { Botao, BotaoSimbolo } from '../../../componentes/basicos/Botao';
import { CaixaDeData } from '../../../componentes/basicos/CaixaDeData';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Indicador, Indicadores } from '../../../componentes/basicos/Indicador';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { SeletorDeMes } from '../../../componentes/basicos/SeletorDePeriodo';
import { abrirFormulario } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import type { Campo } from '../../../componentes/formulario/Formulario';
import { excluir, salvar, useCasa } from '../../../dados/casa';
import { CATEGORIAS_DE_ENTRADA, CATEGORIAS_DE_SAIDA } from '../../../dados/opcoes';
import type { Lancamento, TipoDeLancamento } from '../../../dados/tipos';
import { gastosPorCategoria, resumoDoMes } from '../../../regras/financeiro';
import { totalEmAberto } from '../../../regras/homenagens';
import { totalAtrasado } from '../../../regras/mensalidades';
import { hoje, mesAtual } from '../../../utilitarios/datas';
import { plural, reais } from '../../../utilitarios/textos';

type DadosDoLancamento = Omit<Lancamento, 'id' | 'tipo'>;
const camposDoLancamento = (tipo: TipoDeLancamento): Campo<DadosDoLancamento>[] => [
  { nome: 'descricao', rotulo: 'Descrição', obrigatorio: true, larguraToda: true },
  { nome: 'categoria', rotulo: 'Categoria', tipo: 'escolha', opcoes: tipo === 'Entrada' ? CATEGORIAS_DE_ENTRADA : CATEGORIAS_DE_SAIDA },
  { nome: 'valor', rotulo: 'Valor (R$)', tipo: 'number', minimo: 0, obrigatorio: true },
  { nome: 'data', rotulo: 'Data', tipo: 'date', obrigatorio: true },
  { nome: 'observacoes', rotulo: 'Observação', larguraToda: true },
];

export function Financeiro() {
  const { dados } = useCasa();
  const [mes, setMes] = useState(mesAtual());
  const resumo = resumoDoMes(dados, mes);
  const atrasado = totalAtrasado(dados);
  const homenagens = totalEmAberto(dados);
  const gastos = gastosPorCategoria(dados, mes);
  const lancamentos = dados.lancamentos.filter((l) => l.data.startsWith(mes)).sort((a, b) => b.data.localeCompare(a.data));

  const abrirLancamento = (tipo: TipoDeLancamento, lancamento?: Lancamento) =>
    abrirFormulario<DadosDoLancamento>({
      titulo: `${lancamento ? 'Editar' : 'Nova'} ${tipo.toLowerCase()}`,
      campos: camposDoLancamento(tipo),
      valores: lancamento ?? { data: mes === mesAtual() ? hoje() : `${mes}-01` },
      aoSalvar: (novos) => salvar('lancamentos', { id: lancamento?.id, tipo, ...novos }),
      aoExcluir: lancamento && (() => excluir('lancamentos', lancamento.id)),
    });

  return (
    <Tela icone="financeiro" titulo="Financeiro" acoes={<SeletorDeMes mes={mes} aoMudar={setMes} />}>
      <Indicadores>
        <Indicador destaque valor={reais(resumo.entrou)} legenda="entrou no mês" />
        <Indicador cor="var(--ruim)" valor={reais(resumo.saiu)} legenda="saiu no mês" />
        <Indicador
          cor="var(--mata)"
          valor={<span className={resumo.saldo < 0 ? 'texto-ruim' : undefined}>{reais(resumo.saldo)}</span>}
          legenda="saldo do mês"
        />
        <Indicador valor={reais(atrasado.valor + homenagens)} legenda="a receber (atrasos + homenagens)" />
      </Indicadores>

      <div className="grade">
        <Cartao titulo="De onde veio">
          <Lista>
            <Linha nome="Mensalidades" valor={resumo.mensalidades} para="/mensalidades" />
            <Linha nome="Homenagens" valor={resumo.homenagens} para="/homenagens" />
            <Linha nome="Lanches (vendido)" valor={resumo.lanches} para="/lanches" />
            <Linha nome="Jogos / consultas" valor={resumo.consultas} />
            <Linha nome="Doações e outras entradas" valor={resumo.outrasEntradas} />
          </Lista>
        </Cartao>
        <Cartao titulo="A receber">
          <Lista>
            <Linha
              nome={<>Mensalidades atrasadas <span className="texto-suave">({atrasado.filhos} {plural(atrasado.filhos, 'filho', 'filhos')})</span></>}
              valor={atrasado.valor}
              para="/mensalidades"
            />
            <Linha nome="Homenagens em aberto" valor={homenagens} para="/homenagens" />
          </Lista>
        </Cartao>
        <Cartao titulo="Para onde foi">
          {!gastos.length && <span className="texto-suave">Nenhuma saída no mês.</span>}
          {gastos.map(([categoria, valor]) => (
            <div key={categoria}>
              <div className="linha linha-separada"><span>{categoria}</span><b className="dinheiro">{reais(valor)}</b></div>
              <BarraDeProgresso feito={valor} total={gastos[0][1]} cor="var(--mar)" />
            </div>
          ))}
        </Cartao>
      </div>

      <h2 className="titulo-de-secao">Outras entradas e saídas</h2>
      <div className="linha">
        <Botao onClick={() => abrirLancamento('Entrada')}>+ Entrada</Botao>
        <Botao tipo="azul" onClick={() => abrirLancamento('Saída')}>+ Saída</Botao>
      </div>
      {!lancamentos.length && (
        <Vazio>Sem lançamentos avulsos neste mês. Mensalidades, homenagens e lanches entram no resumo automaticamente.</Vazio>
      )}
      {lancamentos.length > 0 && (
        <Lista emCartao>
          {lancamentos.map((l) => (
            <li key={l.id}>
              <CaixaDeData data={l.data} />
              <div className="cresce">
                <b>{l.descricao}</b>
                <div className="texto-suave">{[l.categoria, l.observacoes].filter(Boolean).join(' · ')}</div>
              </div>
              <b className={`dinheiro ${l.tipo === 'Saída' ? 'texto-ruim' : 'texto-bom'}`}>{l.tipo === 'Saída' ? '−' : '+'} {reais(l.valor)}</b>
              <BotaoSimbolo rotulo="Editar" onClick={() => abrirLancamento(l.tipo, l)}>✎</BotaoSimbolo>
            </li>
          ))}
        </Lista>
      )}
    </Tela>
  );
}

function Linha({ nome, valor, para }: { nome: ReactNode; valor: number; para?: string }) {
  return (
    <li>
      {para ? <Link className="link-discreto cresce" to={para}>{nome} ›</Link> : <span className="cresce">{nome}</span>}
      <b className="dinheiro">{reais(valor)}</b>
    </li>
  );
}
