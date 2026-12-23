import type { ReactNode } from 'react';
import { useCasa } from '../../dados/casa';
import { iniciais } from '../../utilitarios/textos';
import { BotaoLink } from '../basicos/Botao';
import { Icone, type NomeDoIcone } from '../basicos/Icone';
import { Vazio } from '../basicos/Lista';
import { Espada, EnfeitesDeBoasVindas, Ondas } from './Enfeites';
import './Tela.css';

interface PropsDaTela {
  icone: NomeDoIcone;
  titulo: string;
  /** Botões à direita do título. */
  acoes?: ReactNode;
  /** Link "‹ …" no começo, nas telas que abrem de dentro de outra. */
  voltar?: { para: string; nome: string };
  children: ReactNode;
}

/** Cabeçalho azul + conteúdo empilhado. Toda tela começa com este componente ou com <TelaDeBoasVindas>. */
export function Tela({ icone, titulo, acoes, voltar, children }: PropsDaTela) {
  const { nome } = useCasa().dados.configuracao;
  return (
    <>
      <header className="cabecalho">
        <Espada />
        <Ondas />
        <div className="cabecalho-icone"><Icone nome={icone} /></div>
        <div className="cabecalho-titulo">
          <small>{nome}</small>
          <h1>{titulo}</h1>
        </div>
        {acoes && <div className="cabecalho-acoes">{acoes}</div>}
      </header>
      <div className="tela-conteudo pilha">
        {voltar && <div><BotaoLink tipo="neutro" pequeno to={voltar.para}>‹ {voltar.nome}</BotaoLink></div>}
        {children}
      </div>
    </>
  );
}

interface PropsDeBoasVindas {
  titulo: ReactNode;
  acima?: string;
  abaixo: string;
  children: ReactNode;
}

/** Cabeçalho grande com as iniciais da casa: entrada e início. */
export function TelaDeBoasVindas({ titulo, acima, abaixo, children }: PropsDeBoasVindas) {
  const { nome } = useCasa().dados.configuracao;
  return (
    <>
      <header className="cabecalho cabecalho-grande">
        <EnfeitesDeBoasVindas />
        <Ondas />
        <div className="cabecalho-monograma">{iniciais(nome)}</div>
        {acima && <small>{acima}</small>}
        <h1>{titulo}</h1>
        <p>{abaixo}</p>
      </header>
      <div className="tela-conteudo tela-conteudo-sobreposto pilha">{children}</div>
    </>
  );
}

/** Quando o endereço aponta para algo que foi excluído. */
export function TelaNaoEncontrada({ icone, titulo, mensagem, voltar }: Omit<PropsDaTela, 'children' | 'acoes'> & { mensagem: string }) {
  return <Tela icone={icone} titulo={titulo} voltar={voltar}><Vazio>{mensagem}</Vazio></Tela>;
}
