import { useCasa } from '../../dados/casa';
import type { Album } from '../../dados/tipos';
import { fotosDe } from '../../regras/fotos';
import { Botao, BotaoLink } from '../basicos/Botao';
import { Cartao } from '../basicos/Cartao';
import { abrirEnvioDeFotos } from './EnviarFotos';
import { GradeDeFotos } from './GradeDeFotos';

const QUANTAS_MOSTRAR = 12;

/** Fotos no fim da tela de uma homenagem ou lista. */
export function SecaoDeFotos({ album, referencia }: { album: Album; referencia: string }) {
  const fotos = fotosDe(useCasa().dados, album, referencia);
  return (
    <Cartao titulo="Fotos e vídeos" aoLado={fotos.length}>
      <div className="pilha">
        {fotos.length ? <GradeDeFotos fotos={fotos.slice(0, QUANTAS_MOSTRAR)} /> : <span className="texto-suave">Nenhuma foto ainda.</span>}
        <div className="linha">
          <Botao tipo="azul" pequeno onClick={() => abrirEnvioDeFotos(album, referencia)}>+ Enviar fotos</Botao>
          {fotos.length > QUANTAS_MOSTRAR && <BotaoLink tipo="neutro" pequeno to="/fotos">Ver todas ({fotos.length})</BotaoLink>}
        </div>
      </div>
    </Cartao>
  );
}
