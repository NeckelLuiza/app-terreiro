import type { DadosDaCasa, ListaDeObrigacao } from '../dados/tipos';
import { dataCurta } from '../utilitarios/datas';
import { nomeDoFilho } from './filhos';

const maisNovasAntes = (a: ListaDeObrigacao, b: ListaDeObrigacao) => (b.data ?? '').localeCompare(a.data ?? '');

export const listasDaCasa = (dados: DadosDaCasa) => [...dados.listas].sort(maisNovasAntes);
/** As da casa toda e as que são só deste filho. */
export const listasDoFilho = (dados: DadosDaCasa, filho: string | null) =>
  listasDaCasa(dados).filter((l) => !l.filho || l.filho === filho);

export const itensDaLista = (lista: ListaDeObrigacao) => lista.blocos.flatMap((b) => b.itens);
export const chaveDoItemDaLista = (lista: string, item: string) => `${lista}_${item}`;

export const quemLevaDaLista = (dados: DadosDaCasa, chave: string) =>
  dados.respostas.filter((r) => r.itensDeListas?.[chave]).map((r) => nomeDoFilho(dados, r.id) || 'Filho');

/** Texto para colar no WhatsApp. `dono` é o nome do filho, quando a lista não é da casa toda. */
export function textoDaLista(dados: DadosDaCasa, lista: ListaDeObrigacao, dono: string): string {
  const cabecalho = [
    dados.configuracao.nome,
    'Lista de itens para obrigação',
    `Obrigação: ${lista.titulo}`,
    lista.filho ? `Filho(a): ${dono}` : 'Casa toda',
    lista.data && `Data: ${dataCurta(lista.data)}`,
  ];
  const blocos = lista.blocos.map((bloco) =>
    [
      `*${bloco.nome}*`,
      ...bloco.itens.map((i) => `${i.separado ? '☑' : '☐'} ${i.nome}${i.quantidade ? ` — ${i.quantidade}` : ''}`),
    ].join('\n'),
  );
  return [cabecalho.filter(Boolean).join('\n'), ...blocos].join('\n\n');
}
