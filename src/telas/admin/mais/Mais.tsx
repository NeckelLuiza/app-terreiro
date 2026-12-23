import { Fragment } from 'react';
import { Atalho, Atalhos } from '../../../componentes/basicos/Atalho';
import { estaNaBarra, MENU_DA_ADMINISTRACAO } from '../../../componentes/estrutura/navegacao';
import { Tela } from '../../../componentes/estrutura/Tela';

/** No celular, reúne as telas que não cabem na barra de baixo. */
export function Mais() {
  return (
    <Tela icone="mais" titulo="Mais">
      {Object.entries(MENU_DA_ADMINISTRACAO).map(([grupo, itens]) => {
        const foraDaBarra = itens.filter((item) => !estaNaBarra(item));
        return (
          <Fragment key={grupo}>
            <h2 className="titulo-de-secao">{grupo}</h2>
            <Atalhos>
              {foraDaBarra.map((i) => <Atalho key={i.caminho} para={i.caminho} icone={i.icone} nome={i.nome} descricao={i.descricao ?? ''} />)}
            </Atalhos>
          </Fragment>
        );
      })}
    </Tela>
  );
}
