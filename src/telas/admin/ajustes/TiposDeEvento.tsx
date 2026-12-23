import { useState } from 'react';
import { Botao, BotaoSimbolo } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { salvarConfiguracao, useCasa } from '../../../dados/casa';
import type { TipoDeEvento } from '../../../dados/tipos';
import { avisar } from '../../../utilitarios/aviso';
import './TiposDeEvento.css';

/** Nomes e cores dos eventos no calendário. */
export function TiposDeEvento() {
  const salvos = useCasa().dados.configuracao.tiposDeEvento;
  const [tipos, setTipos] = useState(salvos);
  const mudar = (posicao: number, mudancas: Partial<TipoDeEvento>) =>
    setTipos(tipos.map((tipo, i) => (i === posicao ? { ...tipo, ...mudancas } : tipo)));

  async function salvar() {
    const preenchidos = tipos.map((t) => ({ ...t, nome: t.nome.trim() })).filter((t) => t.nome);
    if (!preenchidos.length) return avisar('Deixe pelo menos um tipo de evento');
    if (await salvarConfiguracao({ tiposDeEvento: preenchidos })) avisar('Tipos de evento salvos');
  }

  return (
    <Cartao titulo="Tipos de evento do calendário">
      <div className="pilha">
        {tipos.map((tipo, i) => (
          <div key={i} className="linha linha-fixa">
            <input
              className="entrada cresce"
              value={tipo.nome}
              placeholder="Nome do tipo"
              aria-label="Nome do tipo"
              onChange={(e) => mudar(i, { nome: e.target.value })}
            />
            <input className="cor-do-tipo" type="color" value={tipo.cor} aria-label="Cor" onChange={(e) => mudar(i, { cor: e.target.value })} />
            <BotaoSimbolo rotulo={`Remover ${tipo.nome}`} onClick={() => setTipos(tipos.filter((_, j) => j !== i))}>✕</BotaoSimbolo>
          </div>
        ))}
        <div className="linha linha-separada">
          <Botao tipo="neutro" onClick={() => setTipos([...tipos, { nome: '', cor: '#2f8fcf' }])}>+ Tipo de evento</Botao>
          <Botao onClick={salvar}>Salvar tipos</Botao>
        </div>
      </div>
    </Cartao>
  );
}
