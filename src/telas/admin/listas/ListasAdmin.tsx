import { useNavigate } from 'react-router-dom';
import { BarraDeProgresso } from '../../../componentes/basicos/BarraDeProgresso';
import { Botao } from '../../../componentes/basicos/Botao';
import { CartaoLink } from '../../../componentes/basicos/Cartao';
import { Vazio } from '../../../componentes/basicos/Lista';
import { abrirFormulario } from '../../../componentes/dialogo/dialogos';
import { Tela } from '../../../componentes/estrutura/Tela';
import { salvar, useCasa } from '../../../dados/casa';
import { nomeDoFilho } from '../../../regras/filhos';
import { itensDaLista, listasDaCasa } from '../../../regras/listas';
import { dataCurta } from '../../../utilitarios/datas';
import { camposDaLista, type DadosDaLista } from './camposDaLista';

export function ListasAdmin() {
  const { dados } = useCasa();
  const navegar = useNavigate();
  const listas = listasDaCasa(dados);

  const nova = () =>
    abrirFormulario<DadosDaLista>({
      titulo: 'Nova lista de obrigação',
      campos: camposDaLista(dados),
      aoSalvar: async (lista) => {
        const id = await salvar('listas', { ...lista, blocos: [] });
        if (id) navegar(`/listas/${id}`);
        return id;
      },
    });

  return (
    <Tela icone="listas" titulo="Listas de obrigação" acoes={<Botao tipo="claro" onClick={nova}>+ Nova lista</Botao>}>
      {!listas.length && (
        <Vazio>
          Nenhuma lista ainda. Crie a lista de itens de uma obrigação, separada por orixá ou entidade. Listas da "casa toda"
          aparecem para todos os filhos marcarem o que vão levar.
        </Vazio>
      )}
      <div className="grade">
        {listas.map((lista) => {
          const itens = itensDaLista(lista);
          const separados = itens.filter((i) => i.separado).length;
          return (
            <CartaoLink key={lista.id} para={`/listas/${lista.id}`}>
              <b className="titulo-medio">{lista.titulo}</b>
              <div className="texto-suave">
                {[lista.filho ? nomeDoFilho(dados, lista.filho) : 'Casa toda', dataCurta(lista.data)].filter(Boolean).join(' · ')}
              </div>
              <BarraDeProgresso feito={separados} total={itens.length} />
              <span className="texto-suave">{separados} de {itens.length} itens separados</span>
            </CartaoLink>
          );
        })}
      </div>
    </Tela>
  );
}
