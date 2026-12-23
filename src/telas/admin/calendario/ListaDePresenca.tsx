import { useState } from 'react';
import { Botao } from '../../../componentes/basicos/Botao';
import { Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { Busca } from '../../../componentes/basicos/Filtros';
import { fecharDialogo } from '../../../componentes/dialogo/Dialogo';
import { excluirVarios, salvarVarios, useCasa } from '../../../dados/casa';
import type { Evento } from '../../../dados/tipos';
import { idDaPresenca } from '../../../regras/eventos';
import { filhosAtivos, respostasDe } from '../../../regras/filhos';
import { avisar } from '../../../utilitarios/aviso';
import { dataCurta } from '../../../utilitarios/datas';
import { contem } from '../../../utilitarios/textos';
import './ListaDePresenca.css';

/** Chamada do evento: marca vários de uma vez e grava só no "Salvar presença". */
export function ListaDePresenca({ evento }: { evento: Evento }) {
  const { dados } = useCasa();
  const filhos = filhosAtivos(dados);
  const marcouNoApp = (filho: string) => !!respostasDe(dados, filho)?.presencas?.[evento.data];
  const jaRegistrado = (filho: string) => dados.presencas.some((p) => p.id === idDaPresenca(evento.data, filho));

  const [busca, setBusca] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [presentes, setPresentes] = useState(
    () => new Set(filhos.filter((f) => jaRegistrado(f.id) || marcouNoApp(f.id)).map((f) => f.id)),
  );
  const visiveis = filhos.filter((f) => contem(f.nome, busca));

  function alternar(filho: string) {
    const novos = new Set(presentes);
    if (!novos.delete(filho)) novos.add(filho);
    setPresentes(novos);
  }

  async function salvar() {
    setSalvando(true);
    const incluir = filhos
      .filter((f) => presentes.has(f.id) && !jaRegistrado(f.id))
      .map((f) => ({ id: idDaPresenca(evento.data, f.id), filho: f.id, data: evento.data, evento: evento.id }));
    const retirar = filhos.filter((f) => !presentes.has(f.id) && jaRegistrado(f.id)).map((f) => idDaPresenca(evento.data, f.id));
    const salvou = (await salvarVarios('presencas', incluir)) && (await excluirVarios('presencas', retirar));
    setSalvando(false);
    if (!salvou) return;
    fecharDialogo();
    avisar('Presença salva');
  }

  return (
    <>
      <h2>Presença — {evento.titulo}</h2>
      <div className="pilha">
        <span className="texto-suave">{dataCurta(evento.data)} · quem marcou pelo app já vem marcado</span>
        <Busca valor={busca} aoMudar={setBusca} rotulo="Buscar filho" />
        <div className="linha">
          <Botao tipo="neutro" pequeno onClick={() => setPresentes(new Set([...presentes, ...visiveis.map((f) => f.id)]))}>Marcar todos</Botao>
          <Botao tipo="neutro" pequeno onClick={() => setPresentes(new Set())}>Limpar</Botao>
          <span className="texto-suave">{presentes.size} presentes</span>
        </div>
        <div className="lista-de-presenca">
          {visiveis.map((f) => (
            <label key={f.id}>
              <input className="caixa-de-marcar" type="checkbox" checked={presentes.has(f.id)} onChange={() => alternar(f.id)} />
              <span className="cresce">{f.nome}</span>
              {marcouNoApp(f.id) && <Etiqueta cor="azul">marcou no app</Etiqueta>}
            </label>
          ))}
        </div>
        <div className="linha linha-fim">
          <Botao tipo="neutro" onClick={fecharDialogo}>Cancelar</Botao>
          <Botao disabled={salvando} onClick={salvar}>{salvando ? 'Salvando…' : 'Salvar presença'}</Botao>
        </div>
      </div>
    </>
  );
}
