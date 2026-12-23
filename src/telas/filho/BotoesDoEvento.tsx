import { Botao } from '../../componentes/basicos/Botao';
import { useCasa } from '../../dados/casa';
import type { Evento } from '../../dados/tipos';
import { DIAS_PARA_MARCAR_PRESENCA } from '../../regras/eventos';
import { respostasDe } from '../../regras/filhos';
import { diasDesde } from '../../utilitarios/datas';
import './BotoesDoEvento.css';
import { alternarEuVou, alternarPresenca } from './respostas';

/** "Eu vou" até o dia do evento; "Marcar presença" no dia e nos dias seguintes. */
export function BotoesDoEvento({ evento }: { evento: Evento }) {
  const { dados, usuario } = useCasa();
  const respostas = respostasDe(dados, usuario.filho);
  const vai = !!respostas?.confirmados?.[evento.id];
  const presente = !!respostas?.presencas?.[evento.data];
  const passados = diasDesde(evento.data);
  const podeConfirmar = passados <= 0;
  const podeMarcarPresenca = passados >= 0 && passados <= DIAS_PARA_MARCAR_PRESENCA;
  if (!podeConfirmar && !podeMarcarPresenca) return null;

  return (
    <div className="botoes-do-evento">
      {podeConfirmar && (
        <Botao tipo={vai ? 'feito' : 'neutro'} aria-pressed={vai} onClick={() => alternarEuVou(evento)}>
          {vai ? '✓ Eu vou' : 'Eu vou'}
        </Botao>
      )}
      {podeMarcarPresenca && (
        <Botao tipo={presente ? 'feito' : 'azul'} aria-pressed={presente} onClick={() => alternarPresenca(evento)}>
          {presente ? '✓ Presença marcada' : 'Marcar presença'}
        </Botao>
      )}
    </div>
  );
}
