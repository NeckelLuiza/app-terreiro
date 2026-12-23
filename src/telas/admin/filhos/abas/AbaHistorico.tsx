import { useState } from 'react';
import { BotaoSimbolo } from '../../../../componentes/basicos/Botao';
import { CaixaDeData } from '../../../../componentes/basicos/CaixaDeData';
import { Cartao } from '../../../../componentes/basicos/Cartao';
import { Lista } from '../../../../componentes/basicos/Lista';
import { confirmar } from '../../../../componentes/dialogo/dialogos';
import { Formulario, type Campo } from '../../../../componentes/formulario/Formulario';
import { excluir, salvar, useCasa } from '../../../../dados/casa';
import type { Filho } from '../../../../dados/tipos';
import { avisar } from '../../../../utilitarios/aviso';
import { hoje } from '../../../../utilitarios/datas';

interface NovoRegistro {
  data: string;
  texto: string;
}
const CAMPOS: Campo<NovoRegistro>[] = [
  { nome: 'data', rotulo: 'Data', tipo: 'date', obrigatorio: true },
  {
    nome: 'texto', rotulo: 'O que aconteceu', tipo: 'texto-longo', obrigatorio: true, larguraToda: true,
    exemplo: 'Ex.: Fez amaci, passou para a corrente de incorporação…',
  },
];

export function AbaHistorico({ filho }: { filho: Filho }) {
  const { dados } = useCasa();
  const [adicionados, setAdicionados] = useState(0); // troca a chave do formulário para limpar os campos
  const registros = dados.historico.filter((h) => h.filho === filho.id).sort((a, b) => b.data.localeCompare(a.data));

  async function adicionar(registro: NovoRegistro) {
    if (!(await salvar('historico', { filho: filho.id, ...registro }))) return;
    avisar('Registro adicionado');
    setAdicionados((n) => n + 1);
  }

  return (
    <>
      <Cartao titulo="Novo registro">
        <Formulario key={adicionados} campos={CAMPOS} valores={{ data: hoje() }} aoSalvar={adicionar} textoDoBotao="Adicionar ao histórico" />
      </Cartao>
      {registros.length > 0 && (
        <Lista emCartao>
          {registros.map((h) => (
            <li key={h.id}>
              <CaixaDeData data={h.data} />
              <p className="cresce texto-livre">{h.texto}</p>
              <BotaoSimbolo rotulo="Excluir registro" onClick={() => confirmar('Excluir este registro do histórico?', () => excluir('historico', h.id))}>✕</BotaoSimbolo>
            </li>
          ))}
        </Lista>
      )}
    </>
  );
}
