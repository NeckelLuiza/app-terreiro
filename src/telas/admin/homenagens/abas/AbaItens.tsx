import { useState } from 'react';
import { Botao, BotaoSimbolo } from '../../../../componentes/basicos/Botao';
import { Cartao } from '../../../../componentes/basicos/Cartao';
import { Vazio } from '../../../../componentes/basicos/Lista';
import { abrirFormulario, confirmar } from '../../../../componentes/dialogo/dialogos';
import { Formulario, type Campo } from '../../../../componentes/formulario/Formulario';
import { ItensDaHomenagem } from '../../../../componentes/homenagens/ItensDaHomenagem';
import { casaAgora, salvar } from '../../../../dados/casa';
import { CATEGORIAS_DE_HOMENAGEM } from '../../../../dados/opcoes';
import type { Homenagem, ItemDeHomenagem } from '../../../../dados/tipos';
import { filhosDaCasa, nomeDoFilho } from '../../../../regras/filhos';
import { quantidadeGarantida } from '../../../../regras/homenagens';
import { novoId } from '../../../../utilitarios/textos';

type NovoItem = Omit<ItemDeHomenagem, 'id'>;
const CAMPOS_DO_ITEM: Campo<NovoItem>[] = [
  { nome: 'nome', rotulo: 'Item', obrigatorio: true, exemplo: 'Ex.: Rosas brancas' },
  { nome: 'categoria', rotulo: 'Categoria', tipo: 'escolha', opcoes: CATEGORIAS_DE_HOMENAGEM },
  { nome: 'quantidade', rotulo: 'Quantidade', tipo: 'number', minimo: 1, obrigatorio: true },
  { nome: 'unidade', rotulo: 'Unidade', exemplo: 'un, kg, maço' },
];

export function AbaItens({ homenagem }: { homenagem: Homenagem }) {
  const [ultimaCategoria, setUltimaCategoria] = useState(CATEGORIAS_DE_HOMENAGEM[0]);
  const itens = homenagem.itens ?? [];

  async function adicionar(item: NovoItem) {
    const salvou = await salvar('homenagens', { ...homenagem, itens: [...itens, { id: novoId(), ...item }] });
    if (salvou) setUltimaCategoria(item.categoria);
  }

  return (
    <>
      <Cartao titulo="Adicionar item à lista">
        <Formulario
          key={itens.length}
          campos={CAMPOS_DO_ITEM}
          valores={{ categoria: ultimaCategoria, quantidade: 1 }}
          aoSalvar={adicionar}
          textoDoBotao="Adicionar item"
        />
      </Cartao>
      {itens.length ? (
        <>
          <span className="texto-suave">
            Nomes em azul marcaram pelo app; em cinza, foram atribuídos pela administração (use "Atribuir" para quem não usa o app).
          </span>
          <ItensDaHomenagem
            homenagem={homenagem}
            acoes={(item) => (
              <>
                <Botao tipo="neutro" pequeno onClick={() => atribuir(homenagem, item)}>Atribuir</Botao>
                <BotaoSimbolo rotulo="Excluir item" onClick={() => excluirItem(homenagem, item)}>✕</BotaoSimbolo>
              </>
            )}
          />
        </>
      ) : (
        <Vazio>
          Nenhum item ainda. Cadastre acima o que a homenagem precisa (flores, velas, comidas, bebidas…) e os filhos escolhem
          pelo app o que vão levar.
        </Vazio>
      )}
    </>
  );
}

function atribuir(homenagem: Homenagem, item: ItemDeHomenagem) {
  const { dados } = casaAgora();
  const falta = Math.max(1, item.quantidade - quantidadeGarantida(dados, homenagem, item));
  abrirFormulario<{ filho: string; quantidade: number }>({
    titulo: `Atribuir: ${item.nome}`,
    campos: [
      {
        nome: 'filho', rotulo: 'Filho(a)', tipo: 'escolha', obrigatorio: true,
        opcoes: filhosDaCasa(dados).map((f) => ({ valor: f.id, nome: f.nome })),
      },
      { nome: 'quantidade', rotulo: 'Quantidade (0 tira a atribuição)', tipo: 'number', minimo: 0, obrigatorio: true },
    ],
    valores: { quantidade: falta },
    aoSalvar: ({ filho, quantidade }) => {
      const { [filho]: _, ...outros } = homenagem.atribuicoes?.[item.id] ?? {};
      const doItem = quantidade > 0 ? { ...outros, [filho]: { nome: nomeDoFilho(dados, filho), quantidade } } : outros;
      return salvar('homenagens', { ...homenagem, atribuicoes: { ...homenagem.atribuicoes, [item.id]: doItem } });
    },
  });
}

function excluirItem(homenagem: Homenagem, item: ItemDeHomenagem) {
  confirmar(`Excluir "${item.nome}" da lista? Quem marcou que ia levar perde a marcação.`, () => {
    const { [item.id]: _, ...atribuicoes } = homenagem.atribuicoes ?? {};
    return salvar('homenagens', { ...homenagem, itens: homenagem.itens?.filter((i) => i.id !== item.id), atribuicoes });
  });
}
