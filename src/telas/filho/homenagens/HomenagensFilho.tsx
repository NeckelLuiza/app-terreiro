import { CaixaDeData } from '../../../componentes/basicos/CaixaDeData';
import { CartaoLink } from '../../../componentes/basicos/Cartao';
import { Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { Vazio } from '../../../componentes/basicos/Lista';
import { Tela } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import type { Homenagem } from '../../../dados/tipos';
import { homenagensEmCobranca, itensQueEuLevo, promessaDe, resumoDosItens } from '../../../regras/homenagens';
import { hoje } from '../../../utilitarios/datas';
import { plural, reais } from '../../../utilitarios/textos';

export function HomenagensFilho() {
  const homenagens = homenagensEmCobranca(useCasa().dados);
  return (
    <Tela icone="homenagens" titulo="Homenagens">
      <span className="texto-suave">Toque numa homenagem para dizer quanto vai contribuir e o que vai levar.</span>
      {homenagens.length ? (
        <div className="grade">{homenagens.map((h) => <Resumo key={h.id} homenagem={h} />)}</div>
      ) : (
        <Vazio>Nenhuma homenagem cadastrada ainda.</Vazio>
      )}
    </Tela>
  );
}

function Resumo({ homenagem }: { homenagem: Homenagem }) {
  const { dados, usuario } = useCasa();
  const promessa = promessaDe(dados, homenagem.id, usuario.filho);
  const levo = itensQueEuLevo(dados, usuario.filho, homenagem).length;
  const itens = resumoDosItens(dados, homenagem);
  const faltam = itens.total - itens.garantidos;
  return (
    <CartaoLink para={`/homenagens/${homenagem.id}`}>
      <div className="pilha">
        <div className="linha linha-fixa">
          <CaixaDeData data={homenagem.data} />
          <div className="cresce">
            <b className="titulo-medio">{homenagem.nome}</b>
            <span className="texto-suave">Sugerido {reais(homenagem.valor)}{homenagem.data < hoje() && ' · já aconteceu'}</span>
          </div>
          <span className="texto-suave">›</span>
        </div>
        <div className="linha">
          {promessa
            ? <Etiqueta cor="boa">Contribuição: {reais(promessa.valor)}</Etiqueta>
            : <Etiqueta cor="alerta">Contribuição a combinar</Etiqueta>}
          {levo > 0 && <Etiqueta cor="azul">Você leva {levo} {plural(levo, 'item', 'itens')}</Etiqueta>}
          {itens.total > 0 && <Etiqueta>{faltam} {plural(faltam, 'item falta', 'itens faltam')}</Etiqueta>}
        </div>
      </div>
    </CartaoLink>
  );
}
