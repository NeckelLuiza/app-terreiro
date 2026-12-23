/* Modo demonstração: dados inventados, nada é salvo. Serve para mostrar o app antes de ligar o banco. */
window.bancoDemo = () => {
  const p2 = n => String(n).padStart(2, '0');
  const dia = k => { const d = new Date(); d.setDate(d.getDate() + k); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  const mes = k => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + k); return d.getFullYear() + '-' + p2(d.getMonth() + 1); };
  const nomes = ['Aparecida Exemplo', 'Benedito Exemplo', 'Conceição Exemplo', 'Davi Exemplo', 'Eunice Exemplo', 'Francisco Exemplo', 'Geralda Exemplo', 'Helena Exemplo'];
  const L = [];
  const põe = (col, id, data) => L.push({ col, id, data });
  põe('config', 'casa', { nome: 'Terreiro Ogum e Iemanjá', sacerdote: '', valor: 50, venc: 10, inicio: mes(-2), dias: 30 });
  nomes.forEach((nome, i) => {
    põe('filhos', 'f' + i, { nome, status: 'Ativo', orixa: ['Ogum', 'Iemanjá', 'Oxum', 'Xangô'][i % 4], cargo: 'A definir', tel: '', nasc: (1945 + i * 6) + '-' + mes(0).slice(5) + '-' + p2(3 + i * 3) });
    for (let k = -2; k <= 0; k++) if ((i + k) % 3) põe('mensal', mes(k) + '_f' + i, { ym: mes(k), filho: 'f' + i, valor: 50, data: mes(k) + '-08' });
    if (i !== 5) põe('presenca', dia(-7) + '_f' + i, { filho: 'f' + i, data: dia(-7), evento: 'e0' });
  });
  põe('presenca', dia(-45) + '_f5', { filho: 'f5', data: dia(-45), evento: '' });
  põe('eventos', 'e0', { titulo: 'Gira de Caboclo', tipo: 'Gira', data: dia(-7), hora: '19:30' });
  põe('eventos', 'e1', { titulo: 'Desenvolvimento', tipo: 'Desenvolvimento', data: dia(0), hora: '20:00', obs: 'Vir de roupa branca.' });
  põe('eventos', 'e2', { titulo: 'Gira de Preto Velho', tipo: 'Gira', data: dia(4), hora: '19:30', obs: 'Trazer uma vela branca.' });
  põe('eventos', 'e3', { titulo: 'Mutirão de limpeza', tipo: 'Mutirão / Limpeza', data: dia(11), hora: '09:00' });
  põe('homen', 'h1', { nome: 'Festa de Iemanjá', data: dia(18), valor: 40, obs: 'Entrega das flores no mar ao entardecer.', itens: [
    { id: 'i1', cat: 'Flores', n: 'Rosas brancas', q: 12, un: 'un' }, { id: 'i2', cat: 'Velas', n: 'Vela azul', q: 6, un: 'un' },
    { id: 'i3', cat: 'Comidas', n: 'Manjar', q: 2, un: 'un' }] });
  põe('leva', 'f1', { nome: nomes[1], filho: 'f1', itens: { h1_i1: 6 } });
  põe('listas', 'l1', { titulo: 'Amaci', filho: '', data: dia(11), blocos: [{ nome: 'Oxalá', itens: [{ id: 'a', n: 'Vela branca', q: '7' }, { id: 'b', n: 'Boldo', q: '1 maço' }] }] });
  põe('lanches', 'n1', { desc: 'Lanches da gira', data: dia(-7), venda: 320, custo: 140 });
  põe('estoque', 's1', { item: 'Vela branca', cat: 'Velas', un: 'un', qtd: 8, min: 20 });
  const acc = nomes.slice(0, 3).map((n, i) => ({ filho: 'f' + i, codigo: 'DEMO000' + i, entrou: i < 2 ? new Date().toISOString() : null }));
  const url = {};
  let eu = { admin: false, filho: null, nome: null };
  return {
    demo: true,
    quemSou: async () => eu,
    entrarDemo: async admin => (eu = { admin, filho: admin ? null : 'f0', nome: admin ? null : nomes[0] }),
    entrarCodigo: async () => (eu = { admin: false, filho: 'f0', nome: nomes[0] }),
    entrarAdmin: async () => (eu = { admin: true, filho: null, nome: null }),
    sair: async () => {},
    ligarFicha: async f => (eu = { admin: true, filho: f, nome: (L.find(x => x.col === 'filhos' && x.id === f) || { data: {} }).data.nome }),
    tudo: async () => L,
    gravar: async ls => ls.forEach(l => { const i = L.findIndex(x => x.col === l.col && x.id === l.id); i < 0 ? L.push(l) : L[i] = l; }),
    apagar: async (col, ids) => ids.forEach(id => { const i = L.findIndex(x => x.col === col && x.id === id); if (i >= 0) L.splice(i, 1); }),
    aoMudar() {},
    acessos: async () => acc,
    codigo: async (f, trocar) => { let a = acc.find(x => x.filho === f); if (!a) acc.push(a = { filho: f, entrou: null }); if (!a.codigo || trocar) { a.codigo = Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, 'X'); a.entrou = null; } return a.codigo; },
    tirarAcesso: async f => { const i = acc.findIndex(x => x.filho === f); if (i >= 0) acc.splice(i, 1); },
    enviarArquivo: async (c, b) => { url[c] = URL.createObjectURL(b); },
    enderecos: async cs => Object.fromEntries(cs.map(c => [c, url[c]])),
    apagarArquivos: async () => {}
  };
};
