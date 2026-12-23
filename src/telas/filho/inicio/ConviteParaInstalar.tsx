import { useState } from 'react';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { ehIphone, estaInstalado } from '../../../utilitarios/aparelho';
import { instalar, usePodeInstalar } from '../../../utilitarios/instalacao';

/** Ensina a pôr o app na tela do celular. No iPhone não existe botão de instalar, só o passo a passo. */
export function ConviteParaInstalar() {
  const podeInstalar = usePodeInstalar();
  const [dispensado, setDispensado] = useState(!!localStorage.semInstalar);
  if (dispensado || estaInstalado() || !(podeInstalar || ehIphone)) return null;

  const dispensar = () => {
    localStorage.semInstalar = '1';
    setDispensado(true);
  };
  return (
    <Cartao titulo="Deixe o app na tela do celular">
      {ehIphone ? (
        <ol>
          <li>Abra esta página no <b>Safari</b> e toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li>
          <li>Escolha <b>Adicionar à Tela de Início</b>.</li>
          <li>Toque em <b>Adicionar</b>.</li>
        </ol>
      ) : (
        <p>Assim fica fácil de achar, como qualquer outro aplicativo.</p>
      )}
      <div className="linha">
        {podeInstalar && <Botao onClick={instalar}>Instalar agora</Botao>}
        <Botao tipo="neutro" onClick={dispensar}>{ehIphone ? 'Já fiz' : 'Agora não'}</Botao>
      </div>
    </Cartao>
  );
}
