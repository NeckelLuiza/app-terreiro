import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { ligarMinhaFicha, useCasa, verComoFilho } from '../../../dados/casa';
import { filhosDaCasa, nomeDoFilho } from '../../../regras/filhos';

/** Quem é da administração e também é filho da casa pode ligar a conta à própria ficha. */
export function MinhaFicha() {
  const { dados, usuario } = useCasa();
  const navegar = useNavigate();
  const [escolhida, setEscolhida] = useState('');

  if (usuario.filho) {
    const verOApp = () => {
      verComoFilho(true);
      navegar('/');
    };
    return (
      <Cartao titulo="Sua própria ficha">
        <p>Sua conta está ligada à ficha de <b>{nomeDoFilho(dados, usuario.filho) || usuario.nome}</b>.</p>
        <div className="linha">
          <Botao tipo="azul" onClick={verOApp}>Ver o app como filho</Botao>
          <Botao tipo="neutro" onClick={() => ligarMinhaFicha('')}>Desligar da ficha</Botao>
        </div>
      </Cartao>
    );
  }
  return (
    <Cartao titulo="Sua própria ficha">
      <p className="texto-suave">
        Se você também é filho(a) da casa, ligue sua conta à sua ficha para marcar presença e contribuições, e para ver o app do
        jeito que os filhos veem.
      </p>
      <div className="linha">
        <select className="entrada cresce" aria-label="Sua ficha" value={escolhida} onChange={(e) => setEscolhida(e.target.value)}>
          <option value="">Escolha sua ficha…</option>
          {filhosDaCasa(dados).map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
        <Botao disabled={!escolhida} onClick={() => ligarMinhaFicha(escolhida)}>Ligar à minha conta</Botao>
      </div>
    </Cartao>
  );
}
