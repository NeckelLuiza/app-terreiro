import { confirmar } from '../../../componentes/dialogo/dialogos';
import { casaAgora, excluir, salvar } from '../../../dados/casa';
import type { Filho, Mes } from '../../../dados/tipos';
import { dataDoPagamento, idDaMensalidade, pagamentoDe, valorDaMensalidade } from '../../../regras/mensalidades';
import { nomeDoMes } from '../../../utilitarios/datas';
import { reais } from '../../../utilitarios/textos';

/** Marca o mês como pago; se já estava, pergunta antes de desmarcar. */
export function alternarMensalidade(filho: Filho, mes: Mes) {
  const { dados } = casaAgora();
  const pagamento = pagamentoDe(dados, filho.id, mes);
  if (pagamento) {
    const pergunta = `Desmarcar o pagamento de ${filho.nome} em ${nomeDoMes(mes)} (${reais(pagamento.valor)})?`;
    return confirmar(pergunta, () => excluir('mensalidades', pagamento.id), 'Desmarcar');
  }
  salvar('mensalidades', {
    id: idDaMensalidade(filho.id, mes),
    mes,
    filho: filho.id,
    valor: valorDaMensalidade(dados, filho),
    data: dataDoPagamento(dados, mes),
  });
}
