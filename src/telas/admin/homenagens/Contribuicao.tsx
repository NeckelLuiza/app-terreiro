import { Botao } from '../../../componentes/basicos/Botao';
import { confirmar } from '../../../componentes/dialogo/dialogos';
import { casaAgora, excluir, salvar, useCasa } from '../../../dados/casa';
import type { Filho, Homenagem } from '../../../dados/tipos';
import { contribuicaoDe, idDaContribuicao, promessaDe } from '../../../regras/homenagens';
import { hoje } from '../../../utilitarios/datas';
import { reais } from '../../../utilitarios/textos';

interface Props {
  homenagem: Homenagem;
  filho: Filho;
}

/** Registra o valor prometido pelo filho ou, se não houver, o sugerido pela casa. */
function alternarContribuicao({ homenagem, filho }: Props) {
  const { dados } = casaAgora();
  const contribuicao = contribuicaoDe(dados, homenagem.id, filho.id);
  if (contribuicao) {
    const pergunta = `Desmarcar a contribuição de ${filho.nome} (${reais(contribuicao.valor)})?`;
    return confirmar(pergunta, () => excluir('contribuicoes', contribuicao.id), 'Desmarcar');
  }
  salvar('contribuicoes', {
    id: idDaContribuicao(homenagem.id, filho.id),
    homenagem: homenagem.id,
    filho: filho.id,
    valor: promessaDe(dados, homenagem.id, filho.id)?.valor ?? homenagem.valor,
    data: hoje(),
  });
}

export function BotaoDeContribuicao(props: Props) {
  const contribuicao = contribuicaoDe(useCasa().dados, props.homenagem.id, props.filho.id);
  return (
    <Botao tipo={contribuicao ? 'feito' : 'neutro'} pequeno aria-pressed={!!contribuicao} onClick={() => alternarContribuicao(props)}>
      {contribuicao ? `✓ ${reais(contribuicao.valor)}` : 'Marcar pago'}
    </Botao>
  );
}

/** O que o filho disse no app que vai dar. */
export function TextoDaPromessa({ homenagem, filho }: Props) {
  const promessa = promessaDe(useCasa().dados, homenagem.id, filho.id);
  if (!promessa) return null;
  return (
    <div className="texto-bom">
      Vai contribuir {reais(promessa.valor)}{promessa.observacao && ` — ${promessa.observacao}`}
    </div>
  );
}
