import { useState } from 'react';
import { Botao, BotaoExterno } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Busca, Filtros } from '../../../componentes/basicos/Filtros';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { confirmar, copiarTexto } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import { avisarErro, criarCodigo, tirarAcesso, useCasa } from '../../../dados/casa';
import type { Filho } from '../../../dados/tipos';
import { codigoLegivel, linkDoWhatsApp, textoDoConvite } from '../../../regras/acesso';
import { acessoDe, filhosDaCasa, jaEntrouNoApp } from '../../../regras/filhos';
import { avisar } from '../../../utilitarios/aviso';
import { contem } from '../../../utilitarios/textos';
import { MinhaFicha } from './MinhaFicha';

const FILTROS = { todos: 'Todos', faltam: 'Ainda não entraram', entraram: 'Já entraram' };
const LINKS_POR_VEZ = 8;

export function Acesso() {
  const { dados } = useCasa();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<keyof typeof FILTROS>('todos');
  const filhos = filhosDaCasa(dados);
  const entrou = (f: Filho) => jaEntrouNoApp(dados, f.id);
  const visiveis = filhos.filter((f) => contem(f.nome, busca) && (filtro === 'todos' || entrou(f) === (filtro === 'entraram')));

  return (
    <Tela icone="acesso" titulo="Acesso dos filhos">
      <Cartao titulo="Como os filhos entram">
        <p>
          Cada filho tem um link só dele, sem e-mail nem senha. Toque em <b>WhatsApp</b> para enviar: a pessoa toca no link e já
          está dentro.
        </p>
        <p className="texto-suave">
          Quem tiver o link entra como aquela pessoa. Se alguém perder o celular ou repassar o link, use <b>Trocar link</b>: o
          antigo para de funcionar na hora.
        </p>
        <CriarLinksQueFaltam filhos={filhos.filter((f) => !acessoDe(dados, f.id))} />
      </Cartao>
      <Cartao>
        <div className="pilha">
          <Busca valor={busca} aoMudar={setBusca} rotulo="Buscar filho" />
          <Filtros opcoes={FILTROS} escolhido={filtro} aoEscolher={setFiltro} />
          <span className="texto-suave">{filhos.filter(entrou).length} de {filhos.length} já entraram no app</span>
        </div>
      </Cartao>
      {visiveis.length ? (
        <Lista emCartao>{visiveis.map((f) => <LinhaDoFilho key={f.id} filho={f} />)}</Lista>
      ) : (
        <Vazio>Ninguém nesse filtro.</Vazio>
      )}
      <MinhaFicha />
    </Tela>
  );
}

function CriarLinksQueFaltam({ filhos }: { filhos: Filho[] }) {
  const [criando, setCriando] = useState(false);
  if (!filhos.length) return null;

  async function criar() {
    setCriando(true);
    try {
      for (let i = 0; i < filhos.length; i += LINKS_POR_VEZ) {
        await Promise.all(filhos.slice(i, i + LINKS_POR_VEZ).map((f) => criarCodigo(f.id)));
      }
      avisar('Links criados');
    } catch (erro) {
      avisarErro(erro, 'Faltaram alguns. Toque de novo para continuar.');
    }
    setCriando(false);
  }

  const texto = filhos.length === 1 ? 'Criar o link que falta' : `Criar os ${filhos.length} links que faltam`;
  return <Botao disabled={criando} onClick={criar}>{criando ? `Criando… faltam ${filhos.length}` : texto}</Botao>;
}

function LinhaDoFilho({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const acesso = acessoDe(dados, filho.id);
  const tentar = async (acao: () => Promise<void>, mensagem?: string) => {
    try {
      await acao();
      if (mensagem) avisar(mensagem);
    } catch (erro) {
      avisarErro(erro);
    }
  };

  if (!acesso) {
    return (
      <li>
        <div className="cresce"><b>{filho.nome}</b><div className="texto-suave">sem link</div></div>
        <Botao pequeno onClick={() => tentar(() => criarCodigo(filho.id))}>Criar link</Botao>
      </li>
    );
  }

  const convite = textoDoConvite(dados, acesso);
  const trocar = () =>
    confirmar(
      `Criar um link novo para ${filho.nome}? O antigo para de funcionar e a pessoa precisa entrar de novo.`,
      () => tentar(() => criarCodigo(filho.id, true), 'Link trocado. Envie o novo.'),
      'Trocar link',
    );
  const tirar = () =>
    confirmar(`Tirar o acesso de ${filho.nome} ao app?`, () => tentar(() => tirarAcesso(filho.id), 'Acesso retirado'), 'Tirar acesso');

  return (
    <li>
      <div className="linha cresce">
        <div className="cresce" style={{ minWidth: 170 }}>
          <b>{filho.nome}</b>
          <div className="texto-suave">
            {acesso.entrou ? <span className="texto-bom">✓ já entrou</span> : 'ainda não entrou'} · {codigoLegivel(acesso.codigo)}
          </div>
        </div>
        <BotaoExterno pequeno href={linkDoWhatsApp(filho.telefone, convite)}>WhatsApp</BotaoExterno>
        <Botao tipo="neutro" pequeno onClick={() => copiarTexto(convite, 'Convite copiado')}>Copiar</Botao>
        <Botao tipo="neutro" pequeno onClick={trocar}>Trocar link</Botao>
        <Botao tipo="perigo" pequeno onClick={tirar}>Tirar</Botao>
      </div>
    </li>
  );
}
