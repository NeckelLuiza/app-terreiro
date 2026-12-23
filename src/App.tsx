import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Aviso } from './componentes/basicos/Aviso';
import { Dialogo } from './componentes/dialogo/Dialogo';
import { Estrutura } from './componentes/estrutura/Estrutura';
import { useCasa, usaComoFilho } from './dados/casa';
import { Acesso } from './telas/admin/acesso/Acesso';
import { Ajustes } from './telas/admin/ajustes/Ajustes';
import { CalendarioDaCasa } from './telas/admin/calendario/CalendarioDaCasa';
import { Estoque } from './telas/admin/estoque/Estoque';
import { FichaDoFilho } from './telas/admin/filhos/FichaDoFilho';
import { Filhos } from './telas/admin/filhos/Filhos';
import { Financeiro } from './telas/admin/financeiro/Financeiro';
import { HomenagemAdmin } from './telas/admin/homenagens/HomenagemAdmin';
import { HomenagensAdmin } from './telas/admin/homenagens/HomenagensAdmin';
import { InicioAdmin } from './telas/admin/inicio/InicioAdmin';
import { Lanches } from './telas/admin/lanches/Lanches';
import { ListaAdmin } from './telas/admin/listas/ListaAdmin';
import { ListasAdmin } from './telas/admin/listas/ListasAdmin';
import { Mais } from './telas/admin/mais/Mais';
import { Mensalidades } from './telas/admin/mensalidades/Mensalidades';
import { Entrar } from './telas/entrada/Entrar';
import { SemConexao } from './telas/entrada/SemConexao';
import { Agenda } from './telas/filho/agenda/Agenda';
import { HomenagemFilho } from './telas/filho/homenagens/HomenagemFilho';
import { HomenagensFilho } from './telas/filho/homenagens/HomenagensFilho';
import { InicioFilho } from './telas/filho/inicio/InicioFilho';
import { ListaFilho } from './telas/filho/listas/ListaFilho';
import { ListasFilho } from './telas/filho/listas/ListasFilho';
import { Fotos } from './telas/fotos/Fotos';
import { useTamanhoDaLetra } from './utilitarios/tamanhoDaLetra';

export function App() {
  const casa = useCasa();
  const areaDoFilho = casa.situacao !== 'aberta' || usaComoFilho(casa);
  const tamanhoDaLetra = useTamanhoDaLetra();

  useEffect(() => {
    document.body.classList.toggle('area-do-filho', areaDoFilho);
    document.body.style.setProperty('--tamanho-da-letra', areaDoFilho ? String(tamanhoDaLetra) : '1');
  }, [areaDoFilho, tamanhoDaLetra]);

  return (
    <HashRouter>
      {casa.situacao === 'carregando' && <p className="texto-suave" style={{ padding: 24 }}>Abrindo o caderno da casa…</p>}
      {casa.situacao === 'entrar' && <Entrar />}
      {casa.situacao === 'sem-conexao' && <SemConexao />}
      {casa.situacao === 'aberta' && (areaDoFilho ? <RotasDoFilho /> : <RotasDaAdministracao />)}
      <Dialogo />
      <Aviso />
    </HashRouter>
  );
}

function RotasDaAdministracao() {
  return (
    <Routes>
      <Route element={<Estrutura />}>
        <Route index element={<InicioAdmin />} />
        <Route path="calendario" element={<CalendarioDaCasa />} />
        <Route path="homenagens" element={<HomenagensAdmin />} />
        <Route path="homenagens/:id" element={<HomenagemAdmin />} />
        <Route path="fotos" element={<Fotos />} />
        <Route path="filhos" element={<Filhos />} />
        <Route path="filhos/:id" element={<FichaDoFilho />} />
        <Route path="acesso" element={<Acesso />} />
        <Route path="mensalidades" element={<Mensalidades />} />
        <Route path="lanches" element={<Lanches />} />
        <Route path="financeiro" element={<Financeiro />} />
        <Route path="listas" element={<ListasAdmin />} />
        <Route path="listas/:id" element={<ListaAdmin />} />
        <Route path="estoque" element={<Estoque />} />
        <Route path="ajustes" element={<Ajustes />} />
        <Route path="mais" element={<Mais />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function RotasDoFilho() {
  return (
    <Routes>
      <Route element={<Estrutura />}>
        <Route index element={<InicioFilho />} />
        <Route path="calendario" element={<Agenda />} />
        <Route path="homenagens" element={<HomenagensFilho />} />
        <Route path="homenagens/:id" element={<HomenagemFilho />} />
        <Route path="listas" element={<ListasFilho />} />
        <Route path="listas/:id" element={<ListaFilho />} />
        <Route path="fotos" element={<Fotos />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
