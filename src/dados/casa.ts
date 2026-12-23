import { useSyncExternalStore } from 'react';
import { ehIphone } from '../utilitarios/aparelho';
import { avisar } from '../utilitarios/aviso';
import { novoId } from '../utilitarios/textos';
import { abrirBanco, type Banco, type Registro } from './banco';
import type { BancoDemonstracao } from './bancoDemonstracao';
import { CONFIGURACAO_PADRAO } from './opcoes';
import type { Colecoes, ConfiguracaoDaCasa, DadosDaCasa, NomeDeColecao, Usuario } from './tipos';

/**
 * Estado do app: quem está usando e os dados da casa.
 * As telas leem com `useCasa()` e gravam com as funções exportadas daqui.
 */
export interface EstadoDaCasa {
  situacao: 'carregando' | 'entrar' | 'sem-conexao' | 'aberta';
  usuario: Usuario;
  dados: DadosDaCasa;
  demonstracao: boolean;
  /** A administração está vendo o app como os filhos veem. */
  vendoComoFilho: boolean;
  /** Mensagem de erro da tela de entrada. */
  avisoDeEntrada: string;
}

const dadosVazios = (): DadosDaCasa => ({
  configuracao: CONFIGURACAO_PADRAO,
  acessos: [],
  filhos: [],
  eventos: [],
  presencas: [],
  historico: [],
  mensalidades: [],
  homenagens: [],
  contribuicoes: [],
  lanches: [],
  lancamentos: [],
  estoque: [],
  listas: [],
  respostas: [],
  itensQueLevam: [],
  fotos: [],
});

let estado: EstadoDaCasa = {
  situacao: 'carregando',
  usuario: { admin: false, filho: null, nome: null },
  dados: dadosVazios(),
  demonstracao: false,
  vendoComoFilho: false,
  avisoDeEntrada: '',
};
const ouvintes = new Set<() => void>();

function mudarEstado(mudancas: Partial<EstadoDaCasa>) {
  estado = { ...estado, ...mudancas };
  ouvintes.forEach((avisarTela) => avisarTela());
}
const mudarDados = (mudancas: Partial<DadosDaCasa>) => mudarEstado({ dados: { ...estado.dados, ...mudancas } });

/** Estado neste instante. Em componentes, use `useCasa()`. */
export const casaAgora = () => estado;

export const useCasa = () =>
  useSyncExternalStore((ouvinte) => {
    ouvintes.add(ouvinte);
    return () => ouvintes.delete(ouvinte);
  }, casaAgora);

export const usaComoFilho = (casa: EstadoDaCasa) => !casa.usuario.admin || casa.vendoComoFilho;

let bancoAberto: Banco | null = null;
/** Acesso direto ao banco, para o que não é registro da casa (acessos e arquivos). */
export function banco(): Banco {
  if (!bancoAberto) throw new Error('O banco ainda não foi aberto.');
  return bancoAberto;
}

/* ---------- erros ---------- */

export const semInternet = (erro: unknown) =>
  !navigator.onLine || /fetch|network|load failed/i.test(erro instanceof Error ? erro.message : '');

export function avisarErro(erro: unknown, mensagem = 'Não foi possível salvar. Tente de novo.') {
  console.warn(erro);
  avisar(semInternet(erro) ? 'Sem internet. Tente de novo daqui a pouco.' : mensagem);
}

/* ---------- leitura ---------- */

function aplicar({ colecao, id }: Pick<Registro, 'colecao' | 'id'>, dados: Registro['dados'] | null) {
  if (colecao === 'configuracao') {
    if (dados) mudarDados({ configuracao: { ...estado.dados.configuracao, ...dados } });
    return;
  }
  const outros = (estado.dados[colecao] as { id: string }[] | undefined)?.filter((r) => r.id !== id);
  if (outros) mudarDados({ [colecao]: dados ? [...outros, { ...dados, id }] : outros });
}

let gravacoes = 0;
let fila: Promise<unknown> = Promise.resolve();

async function carregar() {
  let registros: Registro[];
  let gravacoesAntes: number;
  let tentativas = 0;
  // se algo foi gravado durante a leitura, lê de novo para não mostrar dado velho
  do {
    gravacoesAntes = gravacoes;
    await fila;
    registros = await banco().lerTudo();
  } while (gravacoesAntes !== gravacoes && ++tentativas < 3);

  const dados = dadosVazios();
  if (estado.usuario.admin) dados.acessos = await banco().lerAcessos();
  for (const { colecao, id, dados: conteudo } of registros) {
    if (colecao === 'configuracao') dados.configuracao = { ...dados.configuracao, ...conteudo };
    else (dados[colecao] as unknown[] | undefined)?.push({ ...conteudo, id });
  }
  mudarEstado({ dados });
}

/** Busca o que mudou e confere se o acesso continua valendo. */
let ultimaAtualizacao = Date.now();
async function atualizar() {
  if (estado.situacao !== 'aberta' || estado.demonstracao) return;
  ultimaAtualizacao = Date.now();
  try {
    const usuario = await banco().quemSou();
    if (!podeEntrar(usuario)) return void (await abrirCasa(usuario));
    mudarEstado({ usuario });
    await carregar();
  } catch (erro) {
    console.warn(erro);
  }
}

/* ---------- entrada ---------- */

export const limparCodigo = (codigo: string) => codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
const podeEntrar = (usuario: Usuario) => usuario.admin || !!usuario.filho;

let acompanhando = false;
const gravadosAqui = new Map<string, number>();
const chaveDe = (colecao: string, id: string) => `${colecao}/${id}`;

async function abrirCasa(usuario: Usuario) {
  mudarEstado({ usuario });
  if (!podeEntrar(usuario)) return mudarEstado({ situacao: 'entrar', dados: dadosVazios() });
  await carregar();
  mudarEstado({ situacao: 'aberta', avisoDeEntrada: '' });
  if (acompanhando) return;
  acompanhando = true;
  banco().acompanharMudancas((colecao, id, dados) => {
    const ecoDesteAparelho = Date.now() - (gravadosAqui.get(chaveDe(colecao, id)) ?? 0) < 4000;
    if (!ecoDesteAparelho) aplicar({ colecao, id }, dados);
  }, atualizar);
}

export async function iniciar() {
  mudarEstado({ situacao: 'carregando' });
  try {
    bancoAberto ??= await abrirBanco();
    mudarEstado({ demonstracao: bancoAberto.demonstracao });
    let usuario = await bancoAberto.quemSou();

    const codigoDoLink = limparCodigo(new URLSearchParams(location.search).get('c') ?? '');
    const linkNovo = !usuario.filho || localStorage.codigo !== codigoDoLink;
    if (codigoDoLink && !usuario.admin && linkNovo) {
      const quemEntrou = await bancoAberto.entrarComCodigo(codigoDoLink);
      if (quemEntrou.filho) {
        usuario = quemEntrou;
        localStorage.codigo = codigoDoLink;
      } else if (!usuario.filho) {
        mudarEstado({ avisoDeEntrada: 'Esse link não vale mais. Peça um novo para a administração da casa.' });
      }
    }
    // no iPhone o endereço com o código precisa ficar: é ele que vai para a tela de início
    if (codigoDoLink && !ehIphone) history.replaceState(history.state, '', location.pathname + location.hash);
    await abrirCasa(usuario);
  } catch (erro) {
    console.warn(erro);
    mudarEstado({ situacao: 'sem-conexao' });
  }
}

function explicarErroDeEntrada(erro: unknown): string {
  const { code, status, message } = erro as { code?: string; status?: number; message?: string };
  if (semInternet(erro)) return 'Sem internet. Confira a conexão e tente de novo.';
  if (code === 'invalid_credentials') return 'E-mail ou senha incorretos.';
  if (status === 429) return 'Muita gente entrando ao mesmo tempo. Espere alguns minutos e tente de novo.';
  if (message?.includes('administração')) return message;
  return 'Não foi possível entrar agora. Tente de novo.';
}

export async function entrarComCodigo(digitado: string) {
  const codigo = limparCodigo(digitado);
  try {
    const usuario = await banco().entrarComCodigo(codigo);
    if (!usuario.filho) return mostrarAvisoDeEntrada('Código não encontrado. Confira as letras e tente de novo.');
    localStorage.codigo = codigo;
    await abrirCasa(usuario);
  } catch (erro) {
    console.warn(erro);
    mostrarAvisoDeEntrada(explicarErroDeEntrada(erro));
  }
}

export async function entrarComoAdmin(email: string, senha: string) {
  try {
    await abrirCasa(await banco().entrarComoAdmin(email, senha));
  } catch (erro) {
    console.warn(erro);
    mostrarAvisoDeEntrada(explicarErroDeEntrada(erro));
  }
}

export const mostrarAvisoDeEntrada = (aviso = '') => mudarEstado({ avisoDeEntrada: aviso });

export async function entrarNaDemonstracao(admin: boolean) {
  mudarEstado({ vendoComoFilho: false });
  await abrirCasa(await (banco() as BancoDemonstracao).entrarNaDemonstracao(admin));
}

export async function sair() {
  await banco().sair();
  delete localStorage.codigo;
  location.href = location.pathname;
}

export const verComoFilho = (vendoComoFilho: boolean) => mudarEstado({ vendoComoFilho });

export async function ligarMinhaFicha(filho: string) {
  try {
    mudarEstado({ usuario: await banco().ligarFicha(filho) });
  } catch (erro) {
    avisarErro(erro);
  }
}

/* ---------- gravação ---------- */

/** As gravações entram numa fila para chegarem ao banco na ordem em que foram feitas. */
function naFila(colecao: string, ids: string[], gravar: () => Promise<void>): Promise<void> {
  const marcar = () => ids.forEach((id) => gravadosAqui.set(chaveDe(colecao, id), Date.now()));
  gravacoes++;
  marcar();
  const resultado = fila.then(gravar);
  fila = resultado.catch(() => {}).then(marcar);
  return resultado;
}

type Novo<T> = Omit<T, 'id'> & { id?: string };

/** Grava e só depois mostra na tela. Devolve os ids, ou `null` se falhou (o aviso já foi mostrado). */
export async function salvarVarios<C extends NomeDeColecao>(colecao: C, itens: Novo<Colecoes[C]>[]) {
  const registros: Registro[] = itens.map(({ id, ...dados }) => ({ colecao, id: id ?? novoId(), dados }));
  if (!registros.length) return [];
  const ids = registros.map((r) => r.id);
  try {
    await naFila(colecao, ids, () => banco().gravar(registros));
  } catch (erro) {
    avisarErro(erro);
    return null;
  }
  registros.forEach((r) => aplicar(r, r.dados));
  return ids;
}

export async function salvar<C extends NomeDeColecao>(colecao: C, item: Novo<Colecoes[C]>) {
  const ids = await salvarVarios(colecao, [item]);
  return ids && ids[0];
}

export async function excluirVarios(colecao: NomeDeColecao, ids: string[]): Promise<boolean> {
  if (!ids.length) return true;
  try {
    await naFila(colecao, ids, () => banco().apagar(colecao, ids));
  } catch (erro) {
    avisarErro(erro, 'Não foi possível excluir. Tente de novo.');
    return false;
  }
  ids.forEach((id) => aplicar({ colecao, id }, null));
  return true;
}
export const excluir = (colecao: NomeDeColecao, id: string) => excluirVarios(colecao, [id]);

/** Mostra na tela na hora e grava em seguida; se o banco recusar, volta ao que está salvo de verdade. */
export async function salvarNaHora<C extends NomeDeColecao>(colecao: C, item: Colecoes[C]): Promise<boolean> {
  const { id, ...dados } = item;
  aplicar({ colecao, id }, dados);
  try {
    await naFila(colecao, [id], () => banco().gravar([{ colecao, id, dados }]));
    return true;
  } catch (erro) {
    avisarErro(erro);
    await carregar().catch(() => mudarEstado({ situacao: 'sem-conexao' }));
    return false;
  }
}

export async function salvarConfiguracao(mudancas: Partial<ConfiguracaoDaCasa>): Promise<boolean> {
  const { id, ...dados } = { ...estado.dados.configuracao, ...mudancas };
  const registro: Registro = { colecao: 'configuracao', id, dados };
  try {
    await naFila('configuracao', [id], () => banco().gravar([registro]));
  } catch (erro) {
    avisarErro(erro);
    return false;
  }
  aplicar(registro, dados);
  return true;
}

/* ---------- acesso dos filhos ---------- */

export async function criarCodigo(filho: string, trocar = false) {
  const codigo = await banco().codigoDoFilho(filho, trocar);
  const outros = estado.dados.acessos.filter((a) => a.filho !== filho);
  mudarDados({ acessos: [...outros, { filho, codigo, entrou: null }] });
}

export async function tirarAcesso(filho: string) {
  await banco().tirarAcesso(filho);
  mudarDados({ acessos: estado.dados.acessos.filter((a) => a.filho !== filho) });
}

/* ---------- volta ao app e volta da internet ---------- */

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && Date.now() - ultimaAtualizacao > 30_000) atualizar();
});
window.addEventListener('online', () => (estado.situacao === 'sem-conexao' ? iniciar() : atualizar()));
