import { useCasa } from '../../dados/casa';
import type { Evento } from '../../dados/tipos';
import { fotosDe } from '../../regras/fotos';
import { hoje } from '../../utilitarios/datas';
import { Botao } from '../basicos/Botao';
import { abrirEnvioDeFotos } from './EnviarFotos';
import { GradeDeFotos } from './GradeDeFotos';

/** Fotos dentro do cartão do evento. O botão de enviar só aparece quando o evento já chegou. */
export function FotosDoEvento({ evento }: { evento: Evento }) {
  const fotos = fotosDe(useCasa().dados, 'evento', evento.id);
  const jaChegou = evento.data <= hoje();
  if (!fotos.length && !jaChegou) return null;
  return (
    <div className="pilha" style={{ marginTop: 12 }}>
      {fotos.length > 0 && <GradeDeFotos fotos={fotos.slice(0, 8)} />}
      {jaChegou && (
        <div>
          <Botao tipo="neutro" pequeno onClick={() => abrirEnvioDeFotos('evento', evento.id)}>
            + Fotos{fotos.length ? ` (${fotos.length})` : ''}
          </Botao>
        </div>
      )}
    </div>
  );
}
