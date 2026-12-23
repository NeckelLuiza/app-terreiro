/* Conversa com o banco (Supabase). O resto do app só usa window.abrirBanco(). */
(() => {
  const cfg = window.TERREIRO || {};
  const nada = { admin: false, filho: null, nome: null };

  window.abrirBanco = () => {
    if (!cfg.url || !cfg.chave || new URLSearchParams(location.search).has('demo')) return window.bancoDemo();
    const sb = supabase.createClient(cfg.url, cfg.chave, { auth: { detectSessionInUrl: false } });
    const ver = ({ data, error }) => { if (error) throw error; return data; };
    const sessao = async () => ver(await sb.auth.getSession()).session;

    return {
      demo: false,
      async quemSou() { return (await sessao()) ? ver(await sb.rpc('quem_sou')) : nada; },
      async entrarCodigo(codigo) {
        if (!(await sessao())) ver(await sb.auth.signInAnonymously());
        return ver(await sb.rpc('entrar', { p_codigo: codigo }));
      },
      async entrarAdmin(email, password) {
        ver(await sb.auth.signInWithPassword({ email, password }));
        const eu = ver(await sb.rpc('quem_sou'));
        if (!eu.admin) { await sb.auth.signOut({ scope: 'local' }); throw new Error('Esta conta não é da administração.'); }
        return eu;
      },
      async sair() { await sb.auth.signOut({ scope: 'local' }); },
      async ligarFicha(filho) { return ver(await sb.rpc('ligar_minha_ficha', { p_filho: filho })); },

      // o Supabase entrega no máximo 1000 linhas por vez, por isso busca em páginas
      async tudo() {
        const out = [];
        for (let de = 0; ; de += 1000) {
          const p = ver(await sb.from('docs').select('col,id,data').order('col').order('id').range(de, de + 999));
          out.push(...p);
          if (p.length < 1000) return out;
        }
      },
      async gravar(linhas) { ver(await sb.from('docs').upsert(linhas)); },
      async apagar(col, ids) { ver(await sb.from('docs').delete().eq('col', col).in('id', ids)); },
      // "ouvindo" roda quando o canal começa (ou volta) a funcionar: o que mudou antes disso precisa ser buscado
      aoMudar(fn, ouvindo) {
        sb.channel('casa').on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, p => {
          p.eventType === 'DELETE' ? fn(p.old.col, p.old.id, null) : fn(p.new.col, p.new.id, p.new.data);
        }).on('system', {}, p => { if (p.extension === 'postgres_changes' && p.status === 'ok') ouvindo(); }).subscribe();
      },

      async acessos() { return ver(await sb.from('acessos').select('filho,codigo,entrou')); },
      async codigo(filho, trocar) { return ver(await sb.rpc('codigo_do_filho', { p_filho: filho, p_trocar: !!trocar })); },
      async tirarAcesso(filho) { ver(await sb.from('acessos').delete().eq('filho', filho)); },

      async enviarArquivo(caminho, blob) { ver(await sb.storage.from('fotos').upload(caminho, blob, { contentType: blob.type, cacheControl: '31536000' })); },
      async enderecos(caminhos) {
        const r = ver(await sb.storage.from('fotos').createSignedUrls(caminhos, 6 * 3600));
        return Object.fromEntries(r.filter(x => x.signedUrl).map(x => [x.path, x.signedUrl]));
      },
      async apagarArquivos(caminhos) { ver(await sb.storage.from('fotos').remove(caminhos)); }
    };
  };
})();
