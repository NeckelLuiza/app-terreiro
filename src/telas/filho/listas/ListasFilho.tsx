import { CartaoLink } from '../../../componentes/basicos/Cartao';
import { Vazio } from '../../../componentes/basicos/Lista';
import { Tela } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import { respostasDe } from '../../../regras/filhos';
import { chaveDoItemDaLista, itensDaLista, listasDoFilho } from '../../../regras/listas';
import { dataCurta } from '../../../utilitarios/datas';
import { plural } from '../../../utilitarios/textos';

export function ListasFilho() {
  const { dados, usuario } = useCasa();
  const listas = listasDoFilho(dados, usuario.filho);
  const marcados = respostasDe(dados, usuario.filho)?.itensDeListas ?? {};
  return (
    <Tela icone="listas" titulo="Listas">
      <span className="texto-suave">Marque os itens que você vai levar ou que já tem separados.</span>
      {!listas.length && <Vazio>Nenhuma lista para você no momento.</Vazio>}
      <div className="grade">
        {listas.map((lista) => {
          const itens = itensDaLista(lista);
          const meus = itens.filter((i) => marcados[chaveDoItemDaLista(lista.id, i.id)]);
          return (
            <CartaoLink key={lista.id} para={`/listas/${lista.id}`}>
              <b className="titulo-medio">{lista.titulo}</b>
              <div className="texto-suave">{[lista.filho ? 'Sua lista' : 'Casa toda', dataCurta(lista.data)].filter(Boolean).join(' · ')}</div>
              <div className="texto-suave">{itens.length} {plural(itens.length, 'item', 'itens')} · você marcou {meus.length}</div>
            </CartaoLink>
          );
        })}
      </div>
    </Tela>
  );
}
