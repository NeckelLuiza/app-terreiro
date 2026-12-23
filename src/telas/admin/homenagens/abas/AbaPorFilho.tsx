import { Etiqueta } from '../../../../componentes/basicos/Etiqueta';
import { Lista, Vazio } from '../../../../componentes/basicos/Lista';
import { useCasa } from '../../../../dados/casa';
import type { Homenagem } from '../../../../dados/tipos';
import { itensPorPessoa, textoDoItem } from '../../../../regras/homenagens';
import { plural } from '../../../../utilitarios/textos';

export function AbaPorFilho({ homenagem }: { homenagem: Homenagem }) {
  const pessoas = itensPorPessoa(useCasa().dados, homenagem);
  if (!pessoas.length) return <Vazio>Ninguém marcou itens ainda.</Vazio>;
  return (
    <Lista emCartao>
      {pessoas.map(([nome, itens]) => (
        <li key={nome}>
          <div className="cresce">
            <b>{nome}</b>
            <div className="texto-suave">{itens.map(textoDoItem).join(' · ')}</div>
          </div>
          <Etiqueta cor="azul">{itens.length} {plural(itens.length, 'item', 'itens')}</Etiqueta>
        </li>
      ))}
    </Lista>
  );
}
