import { useState, type FormEvent } from 'react';
import { banco, casaAgora, useCasa } from '../../dados/casa';
import type { Album, Foto } from '../../dados/tipos';
import { nomeDoFilho } from '../../regras/filhos';
import { arquivosDaFoto, donoDasFotos, eventosComFotos } from '../../regras/fotos';
import { listasDaCasa, listasDoFilho } from '../../regras/listas';
import { avisar } from '../../utilitarios/aviso';
import { dataCurta } from '../../utilitarios/datas';
import { plural } from '../../utilitarios/textos';
import { Botao } from '../basicos/Botao';
import { abrirDialogo, fecharDialogo } from '../dialogo/Dialogo';
import { enviarArquivo, problemaDoArquivo } from './prepararArquivo';
import { salvarFotos } from './salvarFotos';

export const abrirEnvioDeFotos = (album: Album = 'geral', referencia = '') =>
  abrirDialogo(<EnviarFotos albumInicial={album} referenciaInicial={referencia} />);

function EnviarFotos({ albumInicial, referenciaInicial }: { albumInicial: Album; referenciaInicial: string }) {
  const { dados, usuario } = useCasa();
  const [album, setAlbum] = useState(albumInicial);
  const [andamento, setAndamento] = useState('');

  const comData = (nome: string, data?: string) => (data ? `${nome} · ${dataCurta(data)}` : nome);
  const listas = usuario.admin ? listasDaCasa(dados) : listasDoFilho(dados, usuario.filho);
  const lugares: Record<Exclude<Album, 'geral'>, { rotulo: string; opcoes: { id: string; nome: string }[] }> = {
    homenagem: {
      rotulo: 'Homenagem',
      opcoes: dados.homenagens.toSorted((a, b) => b.data.localeCompare(a.data)).map((h) => ({ id: h.id, nome: comData(h.nome, h.data) })),
    },
    evento: {
      rotulo: 'Evento',
      opcoes: eventosComFotos(dados).slice(0, 60).map((e) => ({ id: e.id, nome: comData(`${e.tipo}: ${e.titulo}`, e.data) })),
    },
    obrigacao: { rotulo: 'Lista de obrigação', opcoes: listas.map((l) => ({ id: l.id, nome: comData(l.titulo, l.data) })) },
  };
  const lugar = album === 'geral' ? null : lugares[album];

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    const referencia = String(formulario.get('referencia') ?? '');
    if (lugar && !referencia) return avisar('Escolha onde guardar');

    const arquivos = formulario.getAll('arquivos') as File[];
    const legenda = String(formulario.get('legenda')).trim();
    const dono = donoDasFotos(usuario);
    const enviadas: Foto[] = [];
    let problema = '';
    for (const [i, arquivo] of arquivos.entries()) {
      setAndamento(`Enviando ${i + 1} de ${arquivos.length}…`);
      const recusa = problemaDoArquivo(arquivo);
      if (recusa) {
        problema = recusa;
        continue;
      }
      try {
        enviadas.push(await enviarArquivo(arquivo, dono, { album, referencia, legenda }));
      } catch (erro) {
        console.warn(erro);
        problema = `Não foi possível enviar ${arquivo.name}.`;
      }
    }

    const nome = usuario.filho ? usuario.nome || nomeDoFilho(casaAgora().dados, usuario.filho) : 'Administração';
    if (enviadas.length && !(await salvarFotos(dono, nome, (fotos) => [...fotos, ...enviadas]))) {
      banco().apagarArquivos(enviadas.flatMap(arquivosDaFoto)).catch(console.warn);
      return setAndamento('');
    }
    fecharDialogo();
    const resultado = enviadas.length && `${enviadas.length} ${plural(enviadas.length, 'arquivo enviado', 'arquivos enviados')}`;
    avisar([resultado, problema].filter(Boolean).join(' · '));
  }

  return (
    <>
      <h2>Enviar fotos e vídeos</h2>
      <form onSubmit={enviar}>
        <div className="campos">
          <label>
            Onde guardar
            <select value={album} onChange={(e) => setAlbum(e.target.value as Album)}>
              <option value="geral">Galeria geral</option>
              <option value="homenagem">Uma homenagem</option>
              <option value="evento">Gira, batuque ou outro evento</option>
              <option value="obrigacao">Uma lista de obrigação</option>
            </select>
          </label>
          {lugar && (
            <label key={album}>
              {lugar.rotulo}
              <select name="referencia" defaultValue={album === albumInicial ? referenciaInicial : undefined}>
                {!lugar.opcoes.length && <option value="">Nada cadastrado ainda</option>}
                {lugar.opcoes.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
              </select>
            </label>
          )}
          <label className="campo-largo">
            Legenda (opcional)
            <input name="legenda" placeholder="Ex.: Entrega das flores no mar" />
          </label>
          <label className="campo-largo">
            Arquivos
            <input name="arquivos" type="file" accept="image/*,video/*" multiple required />
          </label>
        </div>
        <p className="texto-suave">Fotos grandes são reduzidas para economizar espaço. Vídeos até 32 MB cada.</p>
        <p className="texto-suave" role="status">{andamento}</p>
        <div className="linha linha-fim">
          <Botao tipo="neutro" onClick={fecharDialogo}>Cancelar</Botao>
          <Botao type="submit" disabled={!!andamento}>Enviar</Botao>
        </div>
      </form>
    </>
  );
}
