import { useParams } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { Vazio } from '../../../componentes/basicos/Lista';
import { copiarTexto } from '../../../componentes/dialogo/dialogos';
import { Tela, TelaNaoEncontrada } from '../../../componentes/estrutura/Tela';
import { SecaoDeFotos } from '../../../componentes/fotos/SecaoDeFotos';
import { useCasa } from '../../../dados/casa';
import { respostasDe } from '../../../regras/filhos';
import { chaveDoItemDaLista, itensDaLista, listasDoFilho, textoDaLista } from '../../../regras/listas';
import { dataCurta } from '../../../utilitarios/datas';
import { alternarItemDaLista } from '../respostas';
import './ListaFilho.css';

const VOLTAR = { para: '/listas', nome: 'Todas as listas' };

export function ListaFilho() {
  const { id } = useParams();
  const { dados, usuario } = useCasa();
  const lista = listasDoFilho(dados, usuario.filho).find((l) => l.id === id);
  if (!lista) return <TelaNaoEncontrada icone="listas" titulo="Listas" voltar={VOLTAR} mensagem="Lista não encontrada." />;
  const marcados = respostasDe(dados, usuario.filho)?.itensDeListas ?? {};

  return (
    <Tela icone="listas" titulo={lista.titulo} voltar={VOLTAR}>
      <Cartao>
        <p>{[lista.filho ? 'Sua lista' : 'Lista da casa toda', dataCurta(lista.data)].filter(Boolean).join(' · ')}</p>
        <Botao tipo="neutro" onClick={() => copiarTexto(textoDaLista(dados, lista, usuario.nome ?? ''))}>Copiar lista</Botao>
      </Cartao>
      {!itensDaLista(lista).length && <Vazio>Esta lista ainda está vazia.</Vazio>}
      {lista.blocos.filter((b) => b.itens.length).map((bloco) => (
        <Cartao key={bloco.id} titulo={bloco.nome}>
          {bloco.itens.map((item) => {
            const chave = chaveDoItemDaLista(lista.id, item.id);
            return (
              <label key={item.id} className="item-para-levar">
                <input className="caixa-de-marcar" type="checkbox" checked={!!marcados[chave]} onChange={() => alternarItemDaLista(chave)} />
                <span className="cresce">{item.nome}</span>
                <b>{item.quantidade}</b>
                {item.separado && <Etiqueta cor="boa">casa já separou</Etiqueta>}
              </label>
            );
          })}
        </Cartao>
      ))}
      <SecaoDeFotos album="obrigacao" referencia={lista.id} />
    </Tela>
  );
}
