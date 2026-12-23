import { useState } from 'react';
import { useCasa } from '../../dados/casa';
import { corDoTipo } from '../../regras/eventos';
import { doisDigitos, hoje, lerData } from '../../utilitarios/datas';
import { plural } from '../../utilitarios/textos';
import { Bolinha } from '../basicos/Etiqueta';
import { SeletorDeMes } from '../basicos/SeletorDePeriodo';
import './Calendario.css';

const DIAS_DA_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/** Mês em quadrinhos, com uma bolinha por evento. */
export function Calendario({ dia, aoEscolher }: { dia: string; aoEscolher: (dia: string) => void }) {
  const { dados } = useCasa();
  const [mes, setMes] = useState(dia.slice(0, 7));
  const [ano, numeroDoMes] = mes.split('-').map(Number);
  const quantosDias = new Date(ano, numeroDoMes, 0).getDate();
  const dias = Array.from({ length: quantosDias }, (_, i) => `${mes}-${doisDigitos(i + 1)}`);

  return (
    <section className="cartao calendario">
      <SeletorDeMes mes={mes} aoMudar={setMes} />
      <div className="calendario-dias">
        {DIAS_DA_SEMANA.map((letra, i) => <span key={i}>{letra}</span>)}
        {dias.map((data, i) => {
          const eventos = dados.eventos.filter((e) => e.data === data);
          const quantos = eventos.length ? `, ${eventos.length} ${plural(eventos.length, 'evento', 'eventos')}` : '';
          return (
            <button
              key={data}
              type="button"
              className={data === hoje() ? 'calendario-hoje' : undefined}
              style={i === 0 ? { gridColumnStart: lerData(data).getDay() + 1 } : undefined}
              aria-pressed={data === dia}
              aria-label={`dia ${i + 1}${quantos}`}
              onClick={() => aoEscolher(data)}
            >
              {i + 1}
              <span className="calendario-bolinhas">
                {eventos.slice(0, 3).map((e) => <i key={e.id} style={{ background: corDoTipo(dados, e.tipo) }} />)}
              </span>
            </button>
          );
        })}
      </div>
      <div className="calendario-legenda">
        {dados.configuracao.tiposDeEvento.map((t) => <span key={t.nome}><Bolinha cor={t.cor} />{t.nome}</span>)}
      </div>
    </section>
  );
}
