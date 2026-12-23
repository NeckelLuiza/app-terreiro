import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Botao } from '../../../../componentes/basicos/Botao';
import { Cartao } from '../../../../componentes/basicos/Cartao';
import { Busca, Filtros } from '../../../../componentes/basicos/Filtros';
import { Lista, Vazio } from '../../../../componentes/basicos/Lista';
import { copiarTexto } from '../../../../componentes/dialogo/dialogos';
import { useCasa } from '../../../../dados/casa';
import type { Homenagem } from '../../../../dados/tipos';
import { filhosAtivos } from '../../../../regras/filhos';
import { contribuicaoDe, promessaDe, resumoDasContribuicoes } from '../../../../regras/homenagens';
import { avisar } from '../../../../utilitarios/aviso';
import { dataCurta } from '../../../../utilitarios/datas';
import { contem, reais } from '../../../../utilitarios/textos';
import { BotaoDeContribuicao, TextoDaPromessa } from '../Contribuicao';

const FILTROS = { todos: 'Todos', faltam: 'Faltam pagar', prometeram: 'Prometeram', pagaram: 'Pagaram' };

export function AbaContribuicoes({ homenagem }: { homenagem: Homenagem }) {
  const { dados } = useCasa();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<keyof typeof FILTROS>('todos');

  const filhos = filhosAtivos(dados).filter((f) => {
    if (!contem(f.nome, busca)) return false;
    if (filtro === 'faltam') return !contribuicaoDe(dados, homenagem.id, f.id);
    if (filtro === 'pagaram') return !!contribuicaoDe(dados, homenagem.id, f.id);
    if (filtro === 'prometeram') return !!promessaDe(dados, homenagem.id, f.id);
    return true;
  });

  function copiarQuemFalta() {
    const { faltam } = resumoDasContribuicoes(dados, homenagem);
    if (!faltam.length) return avisar('Todo mundo contribuiu!');
    const titulo = `${homenagem.nome} (${dataCurta(homenagem.data)}) — contribuição sugerida ${reais(homenagem.valor)}`;
    copiarTexto(`${titulo}\nFaltam contribuir:\n\n${faltam.map((f) => `• ${f.nome}`).join('\n')}`);
  }

  return (
    <>
      <Cartao>
        <div className="pilha">
          <div className="linha">
            <Busca valor={busca} aoMudar={setBusca} rotulo="Buscar filho" />
            <Botao tipo="neutro" onClick={copiarQuemFalta}>Copiar quem falta pagar</Botao>
          </div>
          <Filtros opcoes={FILTROS} escolhido={filtro} aoEscolher={setFiltro} />
        </div>
      </Cartao>
      {!filhos.length && <Vazio>Ninguém nesse filtro.</Vazio>}
      {filhos.length > 0 && (
        <Lista emCartao>
          {filhos.map((f) => {
            const contribuicao = contribuicaoDe(dados, homenagem.id, f.id);
            return (
              <li key={f.id}>
                <Link className="link-discreto cresce" to={`/filhos/${f.id}`}>
                  <b>{f.nome}</b>
                  {contribuicao && <div className="texto-suave">Pago em {dataCurta(contribuicao.data)}</div>}
                  <TextoDaPromessa homenagem={homenagem} filho={f} />
                </Link>
                <BotaoDeContribuicao homenagem={homenagem} filho={f} />
              </li>
            );
          })}
        </Lista>
      )}
    </>
  );
}
