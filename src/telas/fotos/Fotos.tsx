import { useState } from 'react';
import { Botao } from '../../componentes/basicos/Botao';
import { Cartao } from '../../componentes/basicos/Cartao';
import { Filtros } from '../../componentes/basicos/Filtros';
import { Vazio } from '../../componentes/basicos/Lista';
import { Tela } from '../../componentes/estrutura/Tela';
import { abrirEnvioDeFotos } from '../../componentes/fotos/EnviarFotos';
import { GradeDeFotos } from '../../componentes/fotos/GradeDeFotos';
import { useCasa } from '../../dados/casa';
import { albumParaMostrar, fotosAgrupadas, NOME_DO_ALBUM, todasAsFotos } from '../../regras/fotos';
import { dataCurta } from '../../utilitarios/datas';
import { plural } from '../../utilitarios/textos';

const FILTROS = { todas: 'Todas', ...NOME_DO_ALBUM };

/** Galeria da casa: a mesma para a administração e para os filhos. */
export function Fotos() {
  const { dados } = useCasa();
  const [filtro, setFiltro] = useState<keyof typeof FILTROS>('todas');
  const fotos = todasAsFotos(dados);
  const filtradas = fotos.filter((f) => filtro === 'todas' || albumParaMostrar(dados, f) === filtro);
  const grupos = fotosAgrupadas(dados, filtradas);

  return (
    <Tela icone="fotos" titulo="Fotos" acoes={<Botao tipo="claro" onClick={() => abrirEnvioDeFotos()}>+ Enviar</Botao>}>
      <Cartao>
        <div className="pilha">
          <Filtros opcoes={FILTROS} escolhido={filtro} aoEscolher={setFiltro} />
          <span className="texto-suave">
            {fotos.length} {plural(fotos.length, 'arquivo guardado', 'arquivos guardados')}. Toque numa foto para ver ou baixar.
          </span>
        </div>
      </Cartao>
      {grupos.map((grupo) => (
        <Cartao
          key={grupo.chave}
          titulo={grupo.titulo}
          aoLado={[NOME_DO_ALBUM[grupo.album], dataCurta(grupo.data), grupo.fotos.length].filter(Boolean).join(' · ')}
        >
          <GradeDeFotos fotos={grupo.fotos} />
        </Cartao>
      ))}
      {!grupos.length && <Vazio>Nenhuma foto aqui ainda. Envie as fotos das homenagens, giras, batuques e obrigações.</Vazio>}
    </Tela>
  );
}
