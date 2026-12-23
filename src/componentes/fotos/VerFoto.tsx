import { useEffect, useState } from 'react';
import { banco, casaAgora, useCasa } from '../../dados/casa';
import {
  albumParaMostrar, arquivosDaFoto, NOME_DO_ALBUM, ocasiaoDaFoto, podeApagarFoto, type FotoComDono,
} from '../../regras/fotos';
import { baixarArquivo } from '../../utilitarios/aparelho';
import { avisar } from '../../utilitarios/aviso';
import { dataCurta } from '../../utilitarios/datas';
import { nomeDeArquivo } from '../../utilitarios/textos';
import { Botao } from '../basicos/Botao';
import { fecharDialogo } from '../dialogo/Dialogo';
import { confirmar } from '../dialogo/dialogos';
import { buscarEndereco } from './enderecos';
import { salvarFotos } from './salvarFotos';
import './VerFoto.css';

async function apagar(foto: FotoComDono) {
  const pessoa = casaAgora().dados.fotos.find((p) => p.id === foto.dono);
  if (!pessoa || !(await salvarFotos(pessoa.id, pessoa.nome, (fotos) => fotos.filter((f) => f.id !== foto.id)))) return;
  await banco().apagarArquivos(arquivosDaFoto(foto)).catch(console.warn);
  avisar('Foto excluída');
}

/** Foto ou vídeo em tamanho grande. */
export function VerFoto({ fotos, posicaoInicial }: { fotos: FotoComDono[]; posicaoInicial: number }) {
  const { dados, usuario } = useCasa();
  const [posicao, setPosicao] = useState(posicaoInicial);
  const [url, setUrl] = useState<string>();
  const foto = fotos[posicao];
  const ocasiao = ocasiaoDaFoto(dados, foto);

  useEffect(() => {
    let atual = true;
    setUrl(undefined);
    buscarEndereco(foto.arquivo)
      .catch(() => undefined)
      .then((endereco) => {
        if (!atual) return;
        if (endereco) setUrl(endereco);
        else avisar('Não foi possível abrir. Confira a internet.');
      });
    return () => {
      atual = false;
    };
  }, [foto.arquivo]);

  async function baixar() {
    try {
      const resposta = await fetch(url!);
      if (!resposta.ok) throw new Error(String(resposta.status));
      const nome = nomeDeArquivo(`${ocasiao.titulo} ${foto.enviadaEm.slice(0, 10)}`);
      baixarArquivo(`${nome}.${foto.arquivo.split('.').pop()}`, await resposta.blob());
    } catch {
      avisar('Não foi possível baixar');
    }
  }

  const detalhes = [
    NOME_DO_ALBUM[albumParaMostrar(dados, foto)],
    foto.legenda && foto.album !== 'geral' && ocasiao.titulo,
    dataCurta(ocasiao.data),
    `enviada por ${foto.enviadaPor} em ${new Date(foto.enviadaEm).toLocaleDateString('pt-BR')}`,
  ];
  return (
    <>
      <div className="ver-foto">
        {url && (foto.tipo === 'video'
          ? <video src={url} controls playsInline autoPlay />
          : <img src={url} alt={foto.legenda} />)}
      </div>
      <p className="ver-foto-legenda"><b>{foto.legenda || ocasiao.titulo}</b></p>
      <p className="texto-suave sem-margem">{detalhes.filter(Boolean).join(' · ')}</p>
      <div className="linha dialogo-botoes">
        {posicao > 0 && <Botao tipo="neutro" pequeno onClick={() => setPosicao(posicao - 1)}>‹ Anterior</Botao>}
        {posicao < fotos.length - 1 && <Botao tipo="neutro" pequeno onClick={() => setPosicao(posicao + 1)}>Próxima ›</Botao>}
        <span className="cresce" />
        {podeApagarFoto(usuario, foto) && (
          <Botao tipo="perigo" pequeno onClick={() => confirmar('Excluir esta foto ou vídeo? O arquivo é apagado de vez.', () => apagar(foto))}>
            Excluir
          </Botao>
        )}
        <Botao pequeno disabled={!url} onClick={baixar}>Baixar</Botao>
        <Botao tipo="neutro" pequeno onClick={fecharDialogo}>Fechar</Botao>
      </div>
    </>
  );
}
