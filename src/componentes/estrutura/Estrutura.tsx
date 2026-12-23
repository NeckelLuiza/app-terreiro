import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { entrarNaDemonstracao, useCasa, usaComoFilho, verComoFilho } from '../../dados/casa';
import { Botao } from '../basicos/Botao';
import { Icone } from '../basicos/Icone';
import {
  BARRA_DA_ADMINISTRACAO, BARRA_DO_FILHO, MENU_DA_ADMINISTRACAO, MENU_DO_FILHO, type ItemDoMenu,
} from './navegacao';
import './Estrutura.css';

/** Moldura de todas as telas: menu lateral no computador, barra de baixo no celular. */
export function Estrutura() {
  const casa = useCasa();
  const filho = usaComoFilho(casa);
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const secao = `/${pathname.split('/')[1]}`;
  const barra = filho ? BARRA_DO_FILHO : BARRA_DA_ADMINISTRACAO;
  const secaoDaBarra = filho || barra.some((item) => item.caminho === secao) ? secao : '/mais';

  return (
    <div className="estrutura">
      <aside className="menu-lateral">
        <div className="menu-lateral-casa">
          {casa.dados.configuracao.nome}
          <small>{filho ? 'Área do filho' : 'Administração'}</small>
        </div>
        <nav>
          {filho
            ? <Links itens={MENU_DO_FILHO} secao={secao} />
            : Object.entries(MENU_DA_ADMINISTRACAO).map(([grupo, itens]) => (
                <div key={grupo}>
                  <span className="menu-lateral-grupo">{grupo}</span>
                  <Links itens={itens} secao={secao} />
                </div>
              ))}
        </nav>
        <small className="menu-lateral-rodape">
          {casa.demonstracao ? 'Demonstração: nada é salvo' : 'Dados salvos e sincronizados'}
        </small>
      </aside>

      <main className="conteudo">
        <Faixas />
        <Outlet />
      </main>

      <nav className="barra-de-baixo">
        <Links itens={barra} secao={secaoDaBarra} />
      </nav>
    </div>
  );
}

function Links({ itens, secao }: { itens: ItemDoMenu[]; secao: string }) {
  return itens.map((item) => (
    <Link key={item.caminho} to={item.caminho} aria-current={item.caminho === secao ? 'page' : undefined}>
      <Icone nome={item.icone} />
      <span>{item.nome}</span>
    </Link>
  ));
}

/** Avisos no topo: demonstração e "vendo como filho". */
function Faixas() {
  const { demonstracao, vendoComoFilho, usuario } = useCasa();
  const navegar = useNavigate();
  const trocarDeLado = async () => {
    navegar('/');
    await entrarNaDemonstracao(!usuario.admin);
  };
  const voltar = () => {
    verComoFilho(false);
    navegar('/acesso');
  };
  return (
    <>
      {demonstracao && (
        <div className="faixa">
          <span className="cresce">Demonstração (nada é salvo)</span>
          <Botao tipo="neutro" pequeno onClick={trocarDeLado}>Ver como {usuario.admin ? 'filho' : 'administração'}</Botao>
        </div>
      )}
      {vendoComoFilho && (
        <div className="faixa">
          <span className="cresce">Você está vendo o app como filho.</span>
          <Botao pequeno onClick={voltar}>Voltar para a administração</Botao>
        </div>
      )}
    </>
  );
}
