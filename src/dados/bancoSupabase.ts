import { createClient } from '@supabase/supabase-js';
import type { Banco, Registro } from './banco';
import type { Usuario } from './tipos';

/** Nome de cada coleção no front → valor da coluna "col" na tabela docs (supabase/migrations/). */
const NOME_NO_BANCO: Record<Registro['colecao'], string> = {
  configuracao: 'config',
  filhos: 'filhos',
  eventos: 'eventos',
  presencas: 'presenca',
  historico: 'hist',
  mensalidades: 'mensal',
  homenagens: 'homen',
  contribuicoes: 'contrib',
  lanches: 'lanches',
  lancamentos: 'lanc',
  estoque: 'estoque',
  listas: 'listas',
  respostas: 'membros',
  itensQueLevam: 'leva',
  fotos: 'fotos',
};
const NOME_NO_FRONT = Object.fromEntries(
  Object.entries(NOME_NO_BANCO).map(([front, banco]) => [banco, front]),
) as Record<string, Registro['colecao']>;

const NINGUEM: Usuario = { admin: false, filho: null, nome: null };
const LINHAS_POR_PAGINA = 1000; // o Supabase não entrega mais que isso por vez
const SEIS_HORAS = 6 * 3600;

interface Linha {
  col: string;
  id: string;
  data: Record<string, unknown>;
}

/** Devolve só os dados da resposta; se veio erro, lança. */
function conferir<R extends { data: unknown; error: unknown }>(resposta: R): NonNullable<R['data']> {
  if (resposta.error) throw resposta.error;
  return resposta.data as NonNullable<R['data']>;
}

export function criarBancoSupabase(url: string, chave: string): Banco {
  const supabase = createClient(url, chave, { auth: { detectSessionInUrl: false } });
  const temSessao = async () => !!conferir(await supabase.auth.getSession()).session;
  const arquivos = () => supabase.storage.from('fotos');

  return {
    demonstracao: false,

    async quemSou() {
      return (await temSessao()) ? conferir(await supabase.rpc('quem_sou')) : NINGUEM;
    },
    async entrarComCodigo(codigo) {
      if (!(await temSessao())) conferir(await supabase.auth.signInAnonymously());
      return conferir(await supabase.rpc('entrar', { p_codigo: codigo }));
    },
    async entrarComoAdmin(email, senha) {
      conferir(await supabase.auth.signInWithPassword({ email, password: senha }));
      const usuario: Usuario = conferir(await supabase.rpc('quem_sou'));
      if (!usuario.admin) {
        await supabase.auth.signOut({ scope: 'local' });
        throw new Error('Esta conta não é da administração.');
      }
      return usuario;
    },
    async sair() {
      await supabase.auth.signOut({ scope: 'local' });
    },
    async ligarFicha(filho) {
      return conferir(await supabase.rpc('ligar_minha_ficha', { p_filho: filho }));
    },

    async lerTudo() {
      const registros: Registro[] = [];
      for (let inicio = 0; ; inicio += LINHAS_POR_PAGINA) {
        const pagina: Linha[] = conferir(
          await supabase
            .from('docs')
            .select('col,id,data')
            .order('col')
            .order('id')
            .range(inicio, inicio + LINHAS_POR_PAGINA - 1),
        );
        registros.push(...pagina.map((linha) => ({ colecao: NOME_NO_FRONT[linha.col], id: linha.id, dados: linha.data })));
        if (pagina.length < LINHAS_POR_PAGINA) return registros;
      }
    },
    async gravar(registros) {
      const linhas = registros.map((r) => ({ col: NOME_NO_BANCO[r.colecao], id: r.id, data: r.dados }));
      const { error } = await supabase.from('docs').upsert(linhas);
      if (error) throw error;
    },
    async apagar(colecao, ids) {
      const { error } = await supabase.from('docs').delete().eq('col', NOME_NO_BANCO[colecao]).in('id', ids);
      if (error) throw error;
    },
    acompanharMudancas(aoMudar, aoConectar) {
      supabase
        .channel('casa')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, (mudanca) => {
          const apagou = mudanca.eventType === 'DELETE';
          const linha = (apagou ? mudanca.old : mudanca.new) as Linha;
          aoMudar(NOME_NO_FRONT[linha.col], linha.id, apagou ? null : linha.data);
        })
        .on('system', {}, (aviso: { extension?: string; status?: string }) => {
          if (aviso.extension === 'postgres_changes' && aviso.status === 'ok') aoConectar();
        })
        .subscribe();
    },

    async lerAcessos() {
      return conferir(await supabase.from('acessos').select('filho,codigo,entrou'));
    },
    async codigoDoFilho(filho, trocar) {
      return conferir(await supabase.rpc('codigo_do_filho', { p_filho: filho, p_trocar: trocar }));
    },
    async tirarAcesso(filho) {
      const { error } = await supabase.from('acessos').delete().eq('filho', filho);
      if (error) throw error;
    },

    async enviarArquivo(caminho, arquivo) {
      conferir(await arquivos().upload(caminho, arquivo, { contentType: arquivo.type, cacheControl: '31536000' }));
    },
    async enderecosDosArquivos(caminhos) {
      const enderecos = conferir(await arquivos().createSignedUrls(caminhos, SEIS_HORAS));
      return Object.fromEntries(enderecos.filter((e) => e.path && e.signedUrl).map((e) => [e.path!, e.signedUrl!]));
    },
    async apagarArquivos(caminhos) {
      conferir(await arquivos().remove(caminhos));
    },
  };
}
