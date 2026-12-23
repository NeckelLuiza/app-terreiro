import type { Acesso, NomeDeColecao, Usuario } from './tipos';

/** Um registro como sai do banco: o conteúdo vem sem o id. */
export interface Registro {
  colecao: NomeDeColecao | 'configuracao';
  id: string;
  dados: Record<string, unknown>;
}

/**
 * Tudo o que o front pede ao back. As telas nunca falam com o Supabase direto:
 * se o back mudar, só `bancoSupabase.ts` muda.
 */
export interface Banco {
  demonstracao: boolean;

  quemSou(): Promise<Usuario>;
  entrarComCodigo(codigo: string): Promise<Usuario>;
  entrarComoAdmin(email: string, senha: string): Promise<Usuario>;
  sair(): Promise<void>;
  /** Liga a conta da administração a uma ficha de filho ('' desliga). */
  ligarFicha(filho: string): Promise<Usuario>;

  lerTudo(): Promise<Registro[]>;
  gravar(registros: Registro[]): Promise<void>;
  apagar(colecao: Registro['colecao'], ids: string[]): Promise<void>;
  /** `aoConectar` roda sempre que a atualização ao vivo começa (ou volta) a funcionar. */
  acompanharMudancas(
    aoMudar: (colecao: Registro['colecao'], id: string, dados: Registro['dados'] | null) => void,
    aoConectar: () => void,
  ): void;

  lerAcessos(): Promise<Acesso[]>;
  /** Cria ou devolve o código do filho; `trocar` invalida o anterior. */
  codigoDoFilho(filho: string, trocar: boolean): Promise<string>;
  tirarAcesso(filho: string): Promise<void>;

  enviarArquivo(caminho: string, arquivo: Blob): Promise<void>;
  /** Endereços temporários dos arquivos, por caminho. */
  enderecosDosArquivos(caminhos: string[]): Promise<Record<string, string>>;
  apagarArquivos(caminhos: string[]): Promise<void>;
}

const url = import.meta.env.VITE_SUPABASE_URL;
const chave = import.meta.env.VITE_SUPABASE_CHAVE;

/** Sem configuração, ou com "?demo" no endereço, abre a demonstração. */
export async function abrirBanco(): Promise<Banco> {
  const querDemonstracao = new URLSearchParams(location.search).has('demo');
  if (!url || !chave || querDemonstracao) return (await import('./bancoDemonstracao')).criarBancoDemonstracao();
  return (await import('./bancoSupabase')).criarBancoSupabase(url, chave);
}
