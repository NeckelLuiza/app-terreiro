import type { FormEvent } from 'react';
import { Botao, BotaoSimbolo } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { confirmar } from '../../../componentes/dialogo/dialogos';
import { casaAgora, salvarNaHora, useCasa } from '../../../dados/casa';
import type { BlocoDeLista, ItemDeLista, ListaDeObrigacao } from '../../../dados/tipos';
import { chaveDoItemDaLista, quemLevaDaLista } from '../../../regras/listas';
import { novoId } from '../../../utilitarios/textos';
import './BlocoDaLista.css';

/** Lê a lista do momento, para que toques rápidos não se percam. */
function mudarBlocos(idDaLista: string, mudar: (blocos: BlocoDeLista[]) => BlocoDeLista[]) {
  const lista = casaAgora().dados.listas.find((l) => l.id === idDaLista);
  return lista && salvarNaHora('listas', { ...lista, blocos: mudar(lista.blocos) });
}

/** Itens de um orixá ou entidade dentro da lista. */
export function BlocoDaLista({ lista, bloco }: { lista: ListaDeObrigacao; bloco: BlocoDeLista }) {
  const { dados } = useCasa();
  const mudarItens = (mudar: (itens: ItemDeLista[]) => ItemDeLista[]) =>
    mudarBlocos(lista.id, (blocos) => blocos.map((b) => (b.id === bloco.id ? { ...b, itens: mudar(b.itens) } : b)));

  const alternarSeparado = (id: string) =>
    mudarItens((itens) => itens.map((i) => (i.id === id ? { ...i, separado: !i.separado } : i)));
  const excluirBloco = () =>
    confirmar(`Excluir o bloco "${bloco.nome}" e seus itens?`, () => mudarBlocos(lista.id, (blocos) => blocos.filter((b) => b.id !== bloco.id)));

  function adicionar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const campos = new FormData(formulario);
    const nome = String(campos.get('nome')).trim();
    if (!nome) return;
    mudarItens((itens) => [...itens, { id: novoId(), nome, quantidade: String(campos.get('quantidade')).trim(), separado: false }]);
    formulario.reset();
    formulario.querySelector('input')?.focus();
  }

  return (
    <Cartao titulo={bloco.nome} aoLado={<BotaoSimbolo rotulo={`Excluir bloco ${bloco.nome}`} onClick={excluirBloco}>✕</BotaoSimbolo>}>
      {bloco.itens.map((item) => {
        const pessoas = quemLevaDaLista(dados, chaveDoItemDaLista(lista.id, item.id));
        return (
          <div key={item.id} className={`item-da-lista ${item.separado ? 'item-separado' : ''}`}>
            <input
              className="caixa-de-marcar"
              type="checkbox"
              checked={item.separado}
              onChange={() => alternarSeparado(item.id)}
              aria-label={`Separado: ${item.nome}`}
            />
            <span className="cresce">
              <span className="item-da-lista-nome">{item.nome}</span>
              {pessoas.length > 0 && <small>Vai levar: {pessoas.join(', ')}</small>}
            </span>
            <b>{item.quantidade}</b>
            <BotaoSimbolo rotulo={`Excluir ${item.nome}`} onClick={() => mudarItens((itens) => itens.filter((i) => i.id !== item.id))}>✕</BotaoSimbolo>
          </div>
        );
      })}
      <form className="linha novo-item-da-lista" onSubmit={adicionar}>
        <input className="entrada cresce" name="nome" placeholder="Item (ex.: Vela branca)" aria-label="Item" required />
        <input className="entrada novo-item-quantidade" name="quantidade" placeholder="Qtd." aria-label="Quantidade" />
        <Botao type="submit">Adicionar</Botao>
      </form>
    </Cartao>
  );
}
