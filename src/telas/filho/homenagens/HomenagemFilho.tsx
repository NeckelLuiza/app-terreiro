import { useParams } from 'react-router-dom';
import { Botao, BotaoSimbolo } from '../../../componentes/basicos/Botao';
import { Cartao } from '../../../componentes/basicos/Cartao';
import { Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { Lista, Vazio } from '../../../componentes/basicos/Lista';
import { copiarTexto } from '../../../componentes/dialogo/dialogos';
import { Tela, TelaNaoEncontrada } from '../../../componentes/estrutura/Tela';
import { Formulario, type Campo } from '../../../componentes/formulario/Formulario';
import { SecaoDeFotos } from '../../../componentes/fotos/SecaoDeFotos';
import { ItensDaHomenagem } from '../../../componentes/homenagens/ItensDaHomenagem';
import { useCasa } from '../../../dados/casa';
import type { Homenagem, ItemDeHomenagem } from '../../../dados/tipos';
import { itensQueEuLevo, promessaDe, quantoEuLevo, textoDeQuemLeva, textoDoItem } from '../../../regras/homenagens';
import { dataCurta } from '../../../utilitarios/datas';
import { reais } from '../../../utilitarios/textos';
import { desfazerPromessa, mudarQuantoLevo, prometer } from '../respostas';
import './HomenagemFilho.css';

const VOLTAR = { para: '/homenagens', nome: 'Todas as homenagens' };

export function HomenagemFilho() {
  const { id } = useParams();
  const { dados } = useCasa();
  const homenagem = dados.homenagens.find((h) => h.id === id);
  if (!homenagem) return <TelaNaoEncontrada icone="homenagens" titulo="Homenagens" voltar={VOLTAR} mensagem="Homenagem não encontrada." />;

  return (
    <Tela icone="homenagens" titulo={homenagem.nome} voltar={VOLTAR}>
      <MinhaParte homenagem={homenagem} />
      <MinhaContribuicao homenagem={homenagem} />
      <h2 className="titulo-de-secao">O que levar</h2>
      <span className="texto-suave">Use + e − para dizer quantos você leva. Todos veem o que já está garantido e o que ainda falta.</span>
      {homenagem.itens?.length ? (
        <ItensDaHomenagem homenagem={homenagem} acoes={(item) => <QuantoLevo homenagem={homenagem} item={item} />} />
      ) : (
        <Vazio>A administração ainda não cadastrou os itens desta homenagem.</Vazio>
      )}
      <div><Botao tipo="neutro" onClick={() => copiarTexto(textoDeQuemLeva(dados, homenagem))}>Copiar quem leva o quê</Botao></div>
      <SecaoDeFotos album="homenagem" referencia={homenagem.id} />
    </Tela>
  );
}

function MinhaParte({ homenagem }: { homenagem: Homenagem }) {
  const { dados, usuario } = useCasa();
  const promessa = promessaDe(dados, homenagem.id, usuario.filho);
  const levo = itensQueEuLevo(dados, usuario.filho, homenagem);
  return (
    <Cartao titulo="Sua parte" aoLado={dataCurta(homenagem.data)}>
      <Lista>
        <li>
          <span className="cresce">Contribuição</span>
          {promessa ? <b className="texto-bom">{reais(promessa.valor)}</b> : <Etiqueta cor="alerta">a combinar</Etiqueta>}
        </li>
        <li>
          <span className="cresce">Você leva</span>
          {levo.length ? <b className="texto-bom">{levo.map(textoDoItem).join(', ')}</b> : <span className="texto-suave">nenhum item ainda</span>}
        </li>
      </Lista>
      {homenagem.observacoes && <p className="texto-suave texto-livre">{homenagem.observacoes}</p>}
    </Cartao>
  );
}

interface CamposDaPromessa {
  valor: number;
  observacao: string;
}
const CAMPOS_DA_PROMESSA: Campo<CamposDaPromessa>[] = [
  { nome: 'valor', rotulo: 'Vou contribuir com (R$)', tipo: 'number', minimo: 0, obrigatorio: true },
  { nome: 'observacao', rotulo: 'Observação (opcional)', exemplo: 'Ex.: pago em 2 vezes' },
];

function MinhaContribuicao({ homenagem }: { homenagem: Homenagem }) {
  const { dados, usuario } = useCasa();
  const promessa = promessaDe(dados, homenagem.id, usuario.filho);
  return (
    <Cartao titulo="Contribuição em dinheiro">
      <p className="texto-suave">Sugerido pela casa: {reais(homenagem.valor)}. A administração confirma quando receber.</p>
      <Formulario
        key={`${promessa?.valor}|${promessa?.observacao}`}
        campos={CAMPOS_DA_PROMESSA}
        valores={promessa ?? { valor: homenagem.valor }}
        aoSalvar={({ valor, observacao }) => prometer(homenagem, valor, observacao)}
        textoDoBotao={promessa ? 'Atualizar' : 'Confirmar contribuição'}
        outrosBotoes={promessa && <Botao tipo="neutro" onClick={() => desfazerPromessa(homenagem)}>Desfazer</Botao>}
      />
    </Cartao>
  );
}

function QuantoLevo({ homenagem, item }: { homenagem: Homenagem; item: ItemDeHomenagem }) {
  const { dados, usuario } = useCasa();
  const quantidade = quantoEuLevo(dados, usuario.filho, homenagem.id, item.id);
  return (
    <div className="quanto-levo" role="group" aria-label={`Quantos você leva de ${item.nome}`}>
      <BotaoSimbolo rotulo="Levar menos" disabled={!quantidade} onClick={() => mudarQuantoLevo(homenagem, item, -1)}>−</BotaoSimbolo>
      <b>{quantidade}</b>
      <BotaoSimbolo rotulo="Levar mais" onClick={() => mudarQuantoLevo(homenagem, item, 1)}>+</BotaoSimbolo>
    </div>
  );
}
