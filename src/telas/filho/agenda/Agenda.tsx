import { useState } from 'react';
import { Calendario } from '../../../componentes/calendario/Calendario';
import { CartaoDeEvento } from '../../../componentes/eventos/CartaoDeEvento';
import { Tela } from '../../../componentes/estrutura/Tela';
import { useCasa } from '../../../dados/casa';
import { DIAS_PARA_MARCAR_PRESENCA, eventosDoDia } from '../../../regras/eventos';
import { dataCurta, hoje } from '../../../utilitarios/datas';
import { BotoesDoEvento } from '../BotoesDoEvento';

export function Agenda() {
  const { dados } = useCasa();
  const [dia, setDia] = useState(hoje());
  const eventos = eventosDoDia(dados, dia);
  return (
    <Tela icone="calendario" titulo="Agenda">
      <div className="grade">
        <Calendario dia={dia} aoEscolher={setDia} />
        <div className="pilha">
          <h2 className="titulo-de-secao">Eventos em {dataCurta(dia)}</h2>
          {eventos.map((e) => <CartaoDeEvento key={e.id} evento={e}><BotoesDoEvento evento={e} /></CartaoDeEvento>)}
          {!eventos.length && <span className="texto-suave">Nenhum evento neste dia.</span>}
          <span className="texto-suave">
            "Eu vou" avisa a casa que você pretende ir. A presença pode ser marcada no dia do evento e até{' '}
            {DIAS_PARA_MARCAR_PRESENCA} dias depois.
          </span>
        </div>
      </div>
    </Tela>
  );
}
