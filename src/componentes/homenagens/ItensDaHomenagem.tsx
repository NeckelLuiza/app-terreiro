import type { ReactNode } from 'react';
import { useCasa } from '../../dados/casa';
import type { Homenagem, ItemDeHomenagem } from '../../dados/tipos';
import { quantidadeGarantida, quemLeva } from '../../regras/homenagens';
import { BarraDeProgresso } from '../basicos/BarraDeProgresso';
import { Etiqueta } from '../basicos/Etiqueta';
import './ItensDaHomenagem.css';

interface Props {
  homenagem: Homenagem;
  /** Botões de cada item: a administração atribui, o filho escolhe quantos leva. */
  acoes: (item: ItemDeHomenagem) => ReactNode;
}

/** Itens por categoria, com quanto já está garantido e por quem. */
export function ItensDaHomenagem({ homenagem, acoes }: Props) {
  const itens = homenagem.itens ?? [];
  const categorias = [...new Set(itens.map((i) => i.categoria))];
  return categorias.map((categoria) => (
    <section key={categoria} className="cartao">
      <h3 className="itens-categoria">{categoria}</h3>
      {itens.filter((i) => i.categoria === categoria).map((item) => (
        <Item key={item.id} homenagem={homenagem} item={item}>{acoes(item)}</Item>
      ))}
    </section>
  ));
}

function Item({ homenagem, item, children }: { homenagem: Homenagem; item: ItemDeHomenagem; children: ReactNode }) {
  const { dados } = useCasa();
  const pessoas = quemLeva(dados, homenagem, item);
  const garantido = quantidadeGarantida(dados, homenagem, item);
  const falta = item.quantidade - garantido;
  return (
    <div className="item-de-homenagem">
      <div className="linha linha-fixa">
        <div className="cresce">
          <b>{item.nome}</b>
          <div className="texto-suave">
            {falta <= 0
              ? <><span className="texto-bom">✓ garantido</span> · {garantido} de {item.quantidade} {item.unidade}</>
              : <>faltam <b className="texto-ruim">{falta}</b> de {item.quantidade} {item.unidade}</>}
          </div>
        </div>
        {children}
      </div>
      <BarraDeProgresso feito={garantido} total={item.quantidade} />
      {pessoas.length ? (
        <div className="linha item-de-homenagem-pessoas">
          {pessoas.map((p, i) => <Etiqueta key={i} cor={p.peloApp ? 'azul' : 'cinza'}>{p.nome} · {p.quantidade}</Etiqueta>)}
        </div>
      ) : (
        <span className="texto-suave">Ninguém marcou ainda.</span>
      )}
    </div>
  );
}
