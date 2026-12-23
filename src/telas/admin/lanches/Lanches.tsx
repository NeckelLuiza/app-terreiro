import { useState } from 'react';
import { Botao, BotaoSimbolo } from '../../../componentes/basicos/Botao';
import { CaixaDeData } from '../../../componentes/basicos/CaixaDeData';
import { Indicador, Indicadores } from '../../../componentes/basicos/Indicador';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { SeletorDeMes } from '../../../componentes/basicos/SeletorDePeriodo';
import { abrirFormulario } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import type { Campo } from '../../../componentes/formulario/Formulario';
import { excluir, salvar, useCasa } from '../../../dados/casa';
import type { Lanche } from '../../../dados/tipos';
import { resumoDosLanches } from '../../../regras/financeiro';
import { hoje, mesAtual } from '../../../utilitarios/datas';
import { reais } from '../../../utilitarios/textos';

type DadosDoLanche = Omit<Lanche, 'id'>;
const CAMPOS: Campo<DadosDoLanche>[] = [
  { nome: 'descricao', rotulo: 'Descrição', obrigatorio: true, larguraToda: true, exemplo: 'Ex.: Lanches da gira de Ogum' },
  { nome: 'data', rotulo: 'Data', tipo: 'date', obrigatorio: true },
  { nome: 'responsavel', rotulo: 'Quem organizou' },
  { nome: 'vendido', rotulo: 'Total vendido (R$)', tipo: 'number', minimo: 0, obrigatorio: true },
  { nome: 'gasto', rotulo: 'Gasto com ingredientes (R$)', tipo: 'number', minimo: 0 },
  { nome: 'observacoes', rotulo: 'Observações', tipo: 'texto-longo', larguraToda: true },
];

export function Lanches() {
  const { dados } = useCasa();
  const [mes, setMes] = useState(mesAtual());
  const ano = mes.slice(0, 4);
  const doMes = resumoDosLanches(dados, mes);
  const lanches = dados.lanches.filter((l) => l.data.startsWith(mes)).sort((a, b) => b.data.localeCompare(a.data));

  const abrirLanche = (lanche?: Lanche) =>
    abrirFormulario<DadosDoLanche>({
      titulo: lanche ? 'Editar venda de lanches' : 'Venda de lanches',
      campos: CAMPOS,
      valores: lanche ?? { data: mes === mesAtual() ? hoje() : `${mes}-01`, gasto: 0 },
      aoSalvar: (novos) => salvar('lanches', { id: lanche?.id, ...novos }),
      aoExcluir: lanche && (() => excluir('lanches', lanche.id)),
    });

  return (
    <Tela
      icone="lanches"
      titulo="Lanches"
      acoes={<><SeletorDeMes mes={mes} aoMudar={setMes} /><Botao tipo="claro" onClick={() => abrirLanche()}>+ Venda</Botao></>}
    >
      <Indicadores>
        <Indicador destaque valor={reais(doMes.lucro)} legenda="lucro para a casa no mês" />
        <Indicador cor="var(--bom)" valor={reais(doMes.vendido)} legenda="vendido" />
        <Indicador cor="var(--ruim)" valor={reais(doMes.gasto)} legenda="gasto com ingredientes" />
        <Indicador valor={reais(resumoDosLanches(dados, ano).lucro)} legenda={`lucro em ${ano}`} />
      </Indicadores>
      {!lanches.length && (
        <Vazio>Nenhuma venda de lanches neste mês. Registre o total vendido e o que foi gasto com ingredientes em cada gira.</Vazio>
      )}
      {lanches.length > 0 && (
        <Lista emCartao>
          {lanches.map((l) => {
            const lucro = l.vendido - Number(l.gasto);
            return (
              <li key={l.id}>
                <CaixaDeData data={l.data} />
                <div className="cresce">
                  <b>{l.descricao}</b>
                  <div className="texto-suave">
                    {[`Vendeu ${reais(l.vendido)}`, `gastou ${reais(l.gasto)}`, l.responsavel].filter(Boolean).join(' · ')}
                  </div>
                </div>
                <b className={`dinheiro ${lucro < 0 ? 'texto-ruim' : 'texto-bom'}`}>{reais(lucro)}</b>
                <BotaoSimbolo rotulo="Editar" onClick={() => abrirLanche(l)}>✎</BotaoSimbolo>
              </li>
            );
          })}
        </Lista>
      )}
    </Tela>
  );
}
