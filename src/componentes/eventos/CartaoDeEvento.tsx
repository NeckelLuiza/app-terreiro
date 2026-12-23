import type { ReactNode } from 'react';
import { useCasa } from '../../dados/casa';
import type { Evento } from '../../dados/tipos';
import { corDoTipo } from '../../regras/eventos';
import { Bolinha } from '../basicos/Etiqueta';
import { FotosDoEvento } from '../fotos/FotosDoEvento';

/** Evento na agenda do dia. `acao` fica no canto; `children` são os botões embaixo. */
export function CartaoDeEvento({ evento, acao, children }: { evento: Evento; acao?: ReactNode; children?: ReactNode }) {
  const { dados } = useCasa();
  return (
    <section className="cartao">
      <div className="linha linha-fixa linha-topo">
        <div className="cresce">
          <b className="titulo-medio">{evento.titulo}</b>
          <div className="texto-suave">
            <Bolinha cor={corDoTipo(dados, evento.tipo)} /> {[evento.tipo, evento.hora, evento.responsavel].filter(Boolean).join(' · ')}
          </div>
          {evento.observacoes && <p className="texto-livre">{evento.observacoes}</p>}
        </div>
        {acao}
      </div>
      {children}
      <FotosDoEvento evento={evento} />
    </section>
  );
}
