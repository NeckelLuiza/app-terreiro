import { useState } from 'react';
import { Botao, BotaoSimbolo } from '../../../componentes/basicos/Botao';
import { Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { Busca } from '../../../componentes/basicos/Filtros';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { abrirFormulario, copiarTexto } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import type { Campo } from '../../../componentes/formulario/Formulario';
import { casaAgora, excluir, salvar, salvarNaHora, useCasa } from '../../../dados/casa';
import { CATEGORIAS_DE_ESTOQUE } from '../../../dados/opcoes';
import type { ItemDeEstoque } from '../../../dados/tipos';
import { itensParaRepor, precisaRepor } from '../../../regras/estoque';
import { avisar } from '../../../utilitarios/aviso';
import { contem } from '../../../utilitarios/textos';

type DadosDoItem = Omit<ItemDeEstoque, 'id'>;
const CAMPOS: Campo<DadosDoItem>[] = [
  { nome: 'nome', rotulo: 'Item', obrigatorio: true, larguraToda: true },
  { nome: 'categoria', rotulo: 'Categoria', tipo: 'escolha', opcoes: CATEGORIAS_DE_ESTOQUE },
  { nome: 'unidade', rotulo: 'Unidade (un, kg, maço…)' },
  { nome: 'quantidade', rotulo: 'Quantidade atual', tipo: 'number', minimo: 0 },
  { nome: 'minimo', rotulo: 'Mínimo para repor', tipo: 'number', minimo: 0 },
  { nome: 'observacoes', rotulo: 'Fornecedor / observação', larguraToda: true },
];

const abrirItem = (item?: ItemDeEstoque) =>
  abrirFormulario<DadosDoItem>({
    titulo: item ? 'Editar item' : 'Novo item de estoque',
    campos: CAMPOS,
    valores: item ?? { unidade: 'un', quantidade: 0, minimo: 0 },
    aoSalvar: (novos) => salvar('estoque', { id: item?.id, ...novos }),
    aoExcluir: item && (() => excluir('estoque', item.id)),
  });

function mudarQuantidade(id: string, passo: 1 | -1) {
  const item = casaAgora().dados.estoque.find((i) => i.id === id);
  if (item) salvarNaHora('estoque', { ...item, quantidade: Math.max(0, Number(item.quantidade) + passo) });
}

export function Estoque() {
  const { dados } = useCasa();
  const [busca, setBusca] = useState('');
  const itens = dados.estoque
    .filter((i) => contem(`${i.nome} ${i.categoria}`, busca))
    .sort((a, b) => a.categoria.localeCompare(b.categoria, 'pt') || a.nome.localeCompare(b.nome, 'pt'));

  function copiarCompras() {
    const faltando = itensParaRepor(dados);
    if (!faltando.length) return avisar('Nada para repor');
    const linhas = faltando.map((i) => `• ${i.nome} (tem ${Number(i.quantidade)} ${i.unidade}, mínimo ${Number(i.minimo)})`);
    copiarTexto(`Lista de compras — ${dados.configuracao.nome}\n\n${linhas.join('\n')}`);
  }

  return (
    <Tela icone="estoque" titulo="Estoque" acoes={<Botao tipo="claro" onClick={() => abrirItem()}>+ Item</Botao>}>
      <div className="linha">
        <Busca valor={busca} aoMudar={setBusca} rotulo="Buscar item ou categoria" />
        <Botao tipo="neutro" onClick={copiarCompras}>Copiar lista de compras</Botao>
      </div>
      {!itens.length && (
        <Vazio>{dados.estoque.length ? 'Nada encontrado.' : 'Nenhum item. Registre velas, ervas, guias, bebidas e o que mais a casa usa.'}</Vazio>
      )}
      {itens.length > 0 && (
        <Lista emCartao>
          {itens.map((i) => (
            <li key={i.id}>
              <div className="cresce">
                <b>{i.nome}</b> {precisaRepor(i) && <Etiqueta cor="ruim">repor</Etiqueta>}
                <div className="texto-suave">{i.categoria} · mínimo {Number(i.minimo)} {i.unidade}</div>
              </div>
              <BotaoSimbolo rotulo={`Diminuir ${i.nome}`} onClick={() => mudarQuantidade(i.id, -1)}>−</BotaoSimbolo>
              <b className="dinheiro">{Number(i.quantidade)} {i.unidade}</b>
              <BotaoSimbolo rotulo={`Aumentar ${i.nome}`} onClick={() => mudarQuantidade(i.id, 1)}>+</BotaoSimbolo>
              <BotaoSimbolo rotulo={`Editar ${i.nome}`} onClick={() => abrirItem(i)}>✎</BotaoSimbolo>
            </li>
          ))}
        </Lista>
      )}
    </Tela>
  );
}
