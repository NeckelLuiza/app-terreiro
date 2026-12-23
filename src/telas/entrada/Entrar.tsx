import { useState, type FormEvent } from 'react';
import { Botao } from '../../componentes/basicos/Botao';
import { Cartao } from '../../componentes/basicos/Cartao';
import { TelaDeBoasVindas } from '../../componentes/estrutura/Tela';
import { entrarComCodigo, entrarComoAdmin, entrarNaDemonstracao, mostrarAvisoDeEntrada, useCasa } from '../../dados/casa';
import './Entrar.css';

export function Entrar() {
  const { dados, demonstracao, avisoDeEntrada } = useCasa();
  const [admin, setAdmin] = useState(false);
  const trocar = (novo: boolean) => {
    mostrarAvisoDeEntrada('');
    setAdmin(novo);
  };

  return (
    <div className="entrada-no-app">
      <TelaDeBoasVindas titulo={dados.configuracao.nome} abaixo="Seja bem-vindo(a)">
        {avisoDeEntrada && <div className="cartao entrar-aviso" role="alert">{avisoDeEntrada}</div>}
        {demonstracao ? (
          <Demonstracao />
        ) : admin ? (
          <EntradaDaAdministracao aoVoltar={() => trocar(false)} />
        ) : (
          <>
            <EntradaDoFilho />
            <Botao tipo="neutro" larguraToda onClick={() => trocar(true)}>Sou da administração</Botao>
          </>
        )}
      </TelaDeBoasVindas>
    </div>
  );
}

function Demonstracao() {
  return (
    <Cartao titulo="Demonstração">
      <p>Nomes e valores inventados. Nada do que você fizer aqui fica salvo.</p>
      <div className="linha">
        <Botao onClick={() => entrarNaDemonstracao(false)}>Entrar como filho</Botao>
        <Botao tipo="azul" onClick={() => entrarNaDemonstracao(true)}>Entrar como administração</Botao>
      </div>
    </Cartao>
  );
}

function EntradaDoFilho() {
  const [entrando, enviar] = useEnvio((campos) => entrarComCodigo(String(campos.get('codigo'))));
  return (
    <Cartao titulo="Entrar no app">
      <p>Toque no link que a casa mandou no seu WhatsApp, ou digite o código que veio na mensagem.</p>
      <form className="pilha" onSubmit={enviar}>
        <input
          className="entrada entrar-codigo"
          name="codigo"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={12}
          placeholder="ABCD-2345"
          aria-label="Seu código"
          required
        />
        <Botao type="submit" larguraToda disabled={entrando}>{entrando ? 'Entrando…' : 'Entrar'}</Botao>
      </form>
      <p className="texto-suave">Não tem o código? Peça para a administração da casa.</p>
    </Cartao>
  );
}

function EntradaDaAdministracao({ aoVoltar }: { aoVoltar: () => void }) {
  const [entrando, enviar] = useEnvio((campos) => entrarComoAdmin(String(campos.get('email')).trim(), String(campos.get('senha'))));
  return (
    <Cartao titulo="Administração">
      <form className="pilha" onSubmit={enviar}>
        <div className="campos">
          <label className="campo-largo">E-mail<input name="email" type="email" autoComplete="username" required /></label>
          <label className="campo-largo">Senha<input name="senha" type="password" autoComplete="current-password" required /></label>
        </div>
        <div className="linha linha-fim">
          <Botao tipo="neutro" onClick={aoVoltar}>Voltar</Botao>
          <Botao type="submit" disabled={entrando}>{entrando ? 'Entrando…' : 'Entrar'}</Botao>
        </div>
      </form>
    </Cartao>
  );
}

function useEnvio(entrar: (campos: FormData) => Promise<void>) {
  const [entrando, setEntrando] = useState(false);
  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setEntrando(true);
    await entrar(new FormData(evento.currentTarget));
    setEntrando(false);
  };
  return [entrando, enviar] as const;
}
