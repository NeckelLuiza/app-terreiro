import type { FormEvent } from 'react';
import { Botao, BotaoSimbolo } from '../../../../componentes/basicos/Botao';
import { CaixaDeData } from '../../../../componentes/basicos/CaixaDeData';
import { Cartao } from '../../../../componentes/basicos/Cartao';
import { Lista } from '../../../../componentes/basicos/Lista';
import { excluir, salvar, useCasa } from '../../../../dados/casa';
import type { Filho } from '../../../../dados/tipos';
import { idDaPresenca } from '../../../../regras/eventos';
import { respostasDe } from '../../../../regras/filhos';
import { avisar } from '../../../../utilitarios/aviso';
import { dataCurta, hoje } from '../../../../utilitarios/datas';

export function AbaPresencas({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const daCasa = dados.presencas.filter((p) => p.filho === filho.id).map((p) => ({ ...p, peloApp: false }));
  const doApp = Object.entries(respostasDe(dados, filho.id)?.presencas ?? {})
    .filter(([data]) => !daCasa.some((p) => p.data === data))
    .map(([data, evento]) => ({ id: idDaPresenca(data, filho.id), data, evento, peloApp: true }));
  const presencas = [...daCasa, ...doApp].sort((a, b) => b.data.localeCompare(a.data));

  async function marcar(envio: FormEvent<HTMLFormElement>) {
    envio.preventDefault();
    const data = String(new FormData(envio.currentTarget).get('data'));
    const evento = dados.eventos.find((e) => e.data === data)?.id ?? '';
    if (await salvar('presencas', { id: idDaPresenca(data, filho.id), filho: filho.id, data, evento })) avisar('Presença registrada');
  }

  return (
    <>
      <Cartao titulo="Registrar presença">
        <form className="linha" onSubmit={marcar}>
          <input className="entrada" type="date" name="data" defaultValue={hoje()} required aria-label="Data" />
          <Botao type="submit">Marcar presente</Botao>
        </form>
      </Cartao>
      <Cartao titulo="Presenças" aoLado={`${presencas.length} no total`}>
        {!presencas.length && <span className="texto-suave">Nenhuma presença registrada.</span>}
        <Lista>
          {presencas.map((p) => (
            <li key={p.id}>
              <CaixaDeData data={p.data} />
              <div className="cresce">
                <b>{dados.eventos.find((e) => e.id === p.evento)?.titulo ?? 'Presença na casa'}</b>
                <div className="texto-suave">{dataCurta(p.data)}{p.peloApp && ' · marcada pelo próprio filho no app'}</div>
              </div>
              {!p.peloApp && <BotaoSimbolo rotulo="Remover presença" onClick={() => excluir('presencas', p.id)}>✕</BotaoSimbolo>}
            </li>
          ))}
        </Lista>
      </Cartao>
    </>
  );
}
