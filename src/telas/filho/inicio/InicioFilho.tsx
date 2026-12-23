import { Atalho, Atalhos } from '../../../componentes/basicos/Atalho';
import { Botao } from '../../../componentes/basicos/Botao';
import { Cartao, CartaoLink } from '../../../componentes/basicos/Cartao';
import { Etiqueta } from '../../../componentes/basicos/Etiqueta';
import { confirmar } from '../../../componentes/dialogo/dialogos';
import { TelaDeBoasVindas } from '../../../componentes/estrutura/Tela';
import { sair, useCasa } from '../../../dados/casa';
import type { Evento, Homenagem } from '../../../dados/tipos';
import { DIAS_PARA_MARCAR_PRESENCA, proximosEventos } from '../../../regras/eventos';
import { nomeDoFilho, respostasDe } from '../../../regras/filhos';
import { itensQueEuLevo, promessaDe, proximasHomenagens } from '../../../regras/homenagens';
import { listasDoFilho } from '../../../regras/listas';
import { avisar } from '../../../utilitarios/aviso';
import { dataLonga, diasDesde, hoje, quando, saudacao } from '../../../utilitarios/datas';
import { primeiroNome, reais } from '../../../utilitarios/textos';
import { trocarTamanhoDaLetra } from '../../../utilitarios/tamanhoDaLetra';
import { BotoesDoEvento } from '../BotoesDoEvento';
import { ConviteParaInstalar } from './ConviteParaInstalar';

export function InicioFilho() {
  const { dados, usuario } = useCasa();
  const nome = usuario.nome || nomeDoFilho(dados, usuario.filho ?? '');
  const presencas = respostasDe(dados, usuario.filho)?.presencas ?? {};
  const [proximo, ...depois] = proximosEventos(dados);
  const homenagens = proximasHomenagens(dados).slice(0, 2);
  const semPresenca = dados.eventos
    .filter((e) => diasDesde(e.data) > 0 && diasDesde(e.data) <= DIAS_PARA_MARCAR_PRESENCA && !presencas[e.data])
    .sort((a, b) => b.data.localeCompare(a.data));

  const sairDoApp = () =>
    confirmar(
      usuario.admin
        ? 'Sair da administração neste aparelho?'
        : 'Sair do app neste aparelho? Para voltar, você vai precisar do seu link ou código.',
      sair,
      'Sair',
    );

  return (
    <TelaDeBoasVindas
      acima={dados.configuracao.nome}
      titulo={<>{saudacao()},<i>{primeiroNome(nome) || 'filho(a)'}</i></>}
      abaixo={dataLonga(hoje())}
    >
      <h2 className="so-leitor-de-tela">Próximo encontro</h2>
      {proximo ? (
        <Encontro evento={proximo} />
      ) : (
        <Cartao>
          <b className="titulo-grande">Nenhum encontro marcado</b>
          <span className="texto-suave">Quando a casa marcar a próxima gira, ela aparece aqui.</span>
        </Cartao>
      )}
      <ConviteParaInstalar />

      {semPresenca.length > 0 && <h2 className="titulo-de-secao">Você esteve aqui?</h2>}
      {semPresenca.map((e) => <Encontro key={e.id} evento={e} />)}

      {homenagens.length > 0 && <h2 className="titulo-de-secao">Próximas homenagens</h2>}
      {homenagens.map((h) => <ProximaHomenagem key={h.id} homenagem={h} />)}

      {depois.length > 0 && <h2 className="titulo-de-secao">Depois disso</h2>}
      {depois.slice(0, 3).map((e) => <Encontro key={e.id} evento={e} />)}

      <h2 className="titulo-de-secao">Mais</h2>
      <Atalhos>
        <Atalho para="/listas" icone="listas" nome="Listas" descricao={`${listasDoFilho(dados, usuario.filho).length} para você`} />
        <Atalho para="/fotos" icone="fotos" nome="Fotos" descricao="Ver e enviar" />
      </Atalhos>
      <Botao tipo="neutro" onClick={() => avisar(trocarTamanhoDaLetra())}>Mudar tamanho da letra</Botao>
      <Botao tipo="neutro" onClick={sairDoApp}>Não é você? Sair</Botao>
    </TelaDeBoasVindas>
  );
}

function Encontro({ evento }: { evento: Evento }) {
  return (
    <Cartao>
      <Etiqueta cor="azul">{quando(evento.data)}</Etiqueta>
      <b className="titulo-grande">{evento.titulo}</b>
      <div>{dataLonga(evento.data)}{evento.hora && <> às <b>{evento.hora}</b></>}</div>
      {evento.observacoes && <p className="texto-suave texto-livre">{evento.observacoes}</p>}
      <BotoesDoEvento evento={evento} />
    </Cartao>
  );
}

function ProximaHomenagem({ homenagem }: { homenagem: Homenagem }) {
  const { dados, usuario } = useCasa();
  const promessa = promessaDe(dados, homenagem.id, usuario.filho);
  const levo = itensQueEuLevo(dados, usuario.filho, homenagem);
  return (
    <CartaoLink para={`/homenagens/${homenagem.id}`}>
      <div className="pilha">
        <div>
          <b className="titulo-grande">{homenagem.nome}</b>
          {dataLonga(homenagem.data)}
        </div>
        <div className="linha">
          {promessa
            ? <Etiqueta cor="boa">Você dá {reais(promessa.valor)}</Etiqueta>
            : <Etiqueta cor="alerta">Contribuição a combinar</Etiqueta>}
          {levo.length
            ? <Etiqueta cor="boa">Você leva {levo.map((i) => i.nome).join(', ')}</Etiqueta>
            : <Etiqueta cor="alerta">Escolha o que levar</Etiqueta>}
        </div>
        <span className="botao botao-neutro">Ver e responder</span>
      </div>
    </CartaoLink>
  );
}
