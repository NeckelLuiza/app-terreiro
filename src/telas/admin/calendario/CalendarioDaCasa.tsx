import { useSearchParams } from 'react-router-dom';
import { Botao, BotaoSimbolo } from '../../../componentes/basicos/Botao';
import { Calendario } from '../../../componentes/calendario/Calendario';
import { abrirDialogo } from '../../../componentes/dialogo/Dialogo';
import { abrirFormulario } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import { CartaoDeEvento } from '../../../componentes/eventos/CartaoDeEvento';
import type { Campo } from '../../../componentes/formulario/Formulario';
import { excluir, salvar, useCasa } from '../../../dados/casa';
import type { Evento } from '../../../dados/tipos';
import { eventosDoDia, quantosConfirmaram, quantosMarcaramPresenca } from '../../../regras/eventos';
import { dataCurta, hoje } from '../../../utilitarios/datas';
import { ListaDePresenca } from './ListaDePresenca';

type DadosDoEvento = Omit<Evento, 'id'>;

/** O dia fica no endereço ("?dia=2026-12-23") para o Início poder abrir a tela no dia do evento. */
export function CalendarioDaCasa() {
  const { dados } = useCasa();
  const [parametros, setParametros] = useSearchParams();
  const pedido = parametros.get('dia') ?? '';
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(pedido) ? pedido : hoje();
  const irPara = (novo: string) => setParametros({ dia: novo }, { replace: true });
  const eventos = eventosDoDia(dados, dia);

  const campos: Campo<DadosDoEvento>[] = [
    { nome: 'titulo', rotulo: 'Título', obrigatorio: true, larguraToda: true, exemplo: 'Ex.: Gira de Preto Velho' },
    { nome: 'tipo', rotulo: 'Tipo', tipo: 'escolha', opcoes: dados.configuracao.tiposDeEvento.map((t) => t.nome) },
    { nome: 'data', rotulo: 'Data', tipo: 'date', obrigatorio: true },
    { nome: 'hora', rotulo: 'Horário', tipo: 'time' },
    { nome: 'responsavel', rotulo: 'Responsável' },
    { nome: 'observacoes', rotulo: 'Observações (os filhos também veem)', tipo: 'texto-longo', larguraToda: true },
  ];

  const abrirEvento = (evento?: Evento) =>
    abrirFormulario<DadosDoEvento>({
      titulo: evento ? 'Editar evento' : 'Novo evento',
      campos,
      valores: evento ?? { data: dia },
      aoSalvar: async (novos) => {
        const id = await salvar('eventos', { id: evento?.id, ...novos });
        if (id) irPara(novos.data);
        return id;
      },
      aoExcluir: evento && (() => excluir('eventos', evento.id)),
    });

  return (
    <Tela icone="calendario" titulo="Calendário" acoes={<Botao tipo="claro" onClick={() => abrirEvento()}>+ Evento</Botao>}>
      <div className="grade">
        <Calendario dia={dia} aoEscolher={irPara} />
        <div className="pilha">
          <h2 className="titulo-de-secao">Eventos em {dataCurta(dia)}</h2>
          {eventos.map((evento) => (
            <CartaoDeEvento
              key={evento.id}
              evento={evento}
              acao={<BotaoSimbolo rotulo="Editar evento" onClick={() => abrirEvento(evento)}>✎</BotaoSimbolo>}
            >
              <p className="texto-suave">
                {quantosConfirmaram(dados, evento)} confirmaram que vão · {quantosMarcaramPresenca(dados, evento)} marcaram presença pelo app
              </p>
              <Botao pequeno onClick={() => abrirDialogo(<ListaDePresenca evento={evento} />)}>
                Lista de presença ({dados.presencas.filter((p) => p.data === evento.data).length})
              </Botao>
            </CartaoDeEvento>
          ))}
          {!eventos.length && <span className="texto-suave">Nenhum evento neste dia.</span>}
          <Botao tipo="neutro" larguraToda onClick={() => abrirEvento()}>+ Novo evento em {dataCurta(dia)}</Botao>
        </div>
      </div>
    </Tela>
  );
}
