/* Telas e regras do app do terreiro. Dados: banco.js. Configuração: config.js. */
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(+n||0);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const curYM=()=>today().slice(0,7);
const parse=s=>{const[a,b,c]=String(s||'').split('-').map(Number);return a?new Date(a,(b||1)-1,c||1):null};
const fmtD=s=>{const d=parse(s);return d?d.toLocaleDateString('pt-BR'):''};
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const ymLabel=ym=>{const[a,b]=ym.split('-').map(Number);return new Date(a,b-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})};
const shiftYM=(ym,k)=>{const[a,b]=ym.split('-').map(Number);const d=new Date(a,b-1+k,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const dias=s=>{const d=parse(s);return d?Math.round((parse(today())-d)/864e5):null};
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,'').slice(0,16);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)};
const byName=(a,b)=>(a.nome||'').localeCompare(b.nome||'','pt');

const ORIXAS=['A definir','Exu','Ogum','Oxóssi','Xangô','Oyá / Iansã','Oxum','Iemanjá','Nanã','Omolu / Obaluaê','Oxumaré','Ossain','Logunedé','Obá','Ewá','Ibeji','Oxalá'];
const ENTIDADES=['Caboclos','Pretos Velhos','Erês / Crianças','Exu','Pombagira','Baianos','Boiadeiros','Marinheiros','Ciganos','Malandros','Bará'];
const CARGOS=['A definir','Médium de incorporação','Médium em desenvolvimento','Cambono(a)','Ogã','Ekedi','Pai/Mãe Pequeno(a)','Abiã','Iaô','Ebomi','Assistência / Consulente'];
const STATUS=['Ativo','Afastado','Desligado'];
const DEF_TIPOS=[{n:'Gira',c:'#2f8a55'},{n:'Batuque',c:'#c2410c'},{n:'Homenagem / Festa',c:'#7b4bc4'},{n:'Obrigação',c:'#b7791f'},{n:'Desenvolvimento',c:'#2b6cb0'},{n:'Atendimento / Consulta',c:'#0f766e'},{n:'Reunião',c:'#6b7280'},{n:'Mutirão / Limpeza',c:'#a2522d'}];
const CAT_IN=['Doação','Jogo / Consulta','Rifa / Bingo','Outras entradas'];
const CAT_OUT=['Materiais rituais','Aluguel','Água / Luz / Gás','Alimentos','Manutenção','Outras saídas'];
const CAT_EST=['Velas','Ervas / Folhas','Guias / Fios de contas','Bebidas','Grãos / Alimentos','Louças / Ferramentas','Tecidos / Roupas','Outros'];

const ADMIN_COLS=['filhos','mensal','lanc','eventos','estoque','presenca','homen','contrib','lanches','listas','hist','acesso','membros','leva','fotos'];
const ACENTO=/[\u0300-\u036f]/g;
const S={config:{nome:'Terreiro Ogum e Iemanjá',sacerdote:'',valor:50,venc:10,inicio:'',dias:30,tipos:DEF_TIPOS}};
ADMIN_COLS.forEach(c=>S[c]=[]);
let bd=null,me={id:null,admin:false,nome:''},mode='loading',preview=false,telaAdmin=false,avisoEntrada='';
let hTab='itens',ym=curYM(),q='',chip='todos',calYM=curYM(),calDay=today(),fTab='dados',fYear=+today().slice(0,4),hChip='todos';

/* ---------- dados ---------- */
let escritas=0,fila=Promise.resolve();const meus={};
const codLimpo=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const semRede=e=>!navigator.onLine||/fetch|network|load failed/i.test((e&&(e.message||e.name))||'');
const msgErro=e=>semRede(e)?'Sem internet. Tente de novo daqui a pouco.':'Não foi possível salvar. Tente de novo.';
function aplica(col,id,data){
  if(col==='config'){if(data)S.config=Object.assign({},S.config,data);return}
  if(!S[col])return;S[col]=S[col].filter(x=>x.id!==id);if(data)S[col].push(Object.assign({},data,{id}));
}
async function carregar(){
  let linhas,n=0,antes;
  do{antes=escritas;await fila;linhas=await bd.tudo()}while(antes!==escritas&&++n<3);
  const acc=me.admin?await bd.acessos():[];
  ADMIN_COLS.forEach(c=>S[c]=[]);
  linhas.forEach(l=>l.col==='config'?aplica('config',l.id,l.data):S[l.col]&&S[l.col].push(Object.assign({},l.data,{id:l.id})));
  S.acesso=acc.map(a=>({id:a.filho,filho:a.filho,codigo:a.codigo,entrou:a.entrou}));
}
const souEu=eu=>{me={id:eu.filho||null,admin:!!eu.admin,nome:eu.nome||''};return me.admin||!!me.id};
let ouvindo=false;
async function abrir(eu){
  if(!souEu(eu)){mode='entrar';return render()}
  await carregar();mode='db';avisoEntrada='';
  if(!ouvindo){ouvindo=true;bd.aoMudar((col,id,data)=>{
    if(Date.now()-(meus[col+'/'+id]||0)<4000)return; // eco do que este aparelho acabou de gravar
    aplica(col,id,data);renderRemoto()},atualizar)}
  render();
}
async function iniciar(){
  mode='loading';render();
  try{
    bd=bd||window.abrirBanco();
    let eu=await bd.quemSou();
    const c=codLimpo(new URLSearchParams(location.search).get('c'));
    if(c&&!eu.admin&&(!eu.filho||localStorage.codigo!==c)){
      const novo=await bd.entrarCodigo(c);
      if(novo.filho){eu=novo;localStorage.codigo=c}
      else if(!eu.filho)avisoEntrada='Esse link não vale mais. Peça um novo para a administração da casa.';
    }
    // no iPhone o endereço com o código precisa ficar: é ele que vai para a tela de início
    if(c&&!IOS)history.replaceState(null,'',location.pathname+location.hash);
    await abrir(eu);
  }catch(e){console.warn(e);mode='offline';render()}
}
/* ao voltar para o app, busca o que mudou e confere se o acesso continua valendo */
let ultima=Date.now();
async function atualizar(){
  if(mode!=='db'||bd.demo)return;ultima=Date.now();
  try{const eu=await bd.quemSou();if(!souEu(eu))return abrir(eu);await carregar();renderRemoto()}catch(e){console.warn(e)}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-ultima>30000){for(const k in URLS)delete URLS[k];atualizar()}});
window.addEventListener('online',()=>mode==='offline'?iniciar():atualizar());

/* gravações entram numa fila para chegarem ao banco na ordem em que foram feitas */
function gravar(col,fn,ids){
  escritas++;ids.forEach(i=>meus[col+'/'+i]=Date.now());
  const r=fila.then(fn);
  fila=r.catch(()=>{}).then(()=>{ids.forEach(i=>meus[col+'/'+i]=Date.now())});
  return r;
}
async function saveMany(col,objs){
  const ls=objs.map(o=>{const data=Object.assign({},o);const id=o.id||uid();delete data.id;return{col,id,data}});
  if(!ls.length)return[];
  try{await gravar(col,()=>bd.gravar(ls),ls.map(l=>l.id))}catch(e){console.warn(e);toast(msgErro(e));return false}
  ls.forEach(l=>aplica(col,l.id,l.data));render();return ls.map(l=>l.id);
}
async function save(col,obj){const r=await saveMany(col,[obj]);return r&&r[0]}
async function delMany(col,ids){
  if(!ids.length)return true;
  try{await gravar(col,()=>bd.apagar(col,ids),ids)}catch(e){console.warn(e);toast('Não foi possível excluir. Confira a internet.');return false}
  ids.forEach(i=>aplica(col,i,null));render();return true;
}
const del=(col,id)=>delMany(col,[id]);
const saveConfig=c=>save('config',Object.assign({},S.config,c,{id:'casa'}));
/* grava na hora na tela; se o banco recusar, volta ao que está salvo de verdade */
async function saveJa(col,id,next){
  aplica(col,id,next);render();
  try{await gravar(col,()=>bd.gravar([{col,id,data:next}]),[id]);return true}
  catch(e){console.warn(e);toast(msgErro(e));try{await carregar()}catch(e2){mode='offline'}render();return false}
}
const myAcc=()=>me.id?{id:me.id,filho:me.id,nome:me.nome||nomeF(me.id)}:null;
const myMem=()=>S.membros.find(m=>m.id===me.id)||null;
async function saveMem(patch){
  if(!me.id)return toast('Ligue sua conta a uma ficha em Acesso dos filhos');
  const cur=Object.assign({},myMem()||{});delete cur.id;
  return saveJa('membros',me.id,Object.assign(cur,patch(cur)||{}));
}

/* ---------- regras ---------- */
const tipos=()=>(S.config.tipos&&S.config.tipos.length?S.config.tipos:DEF_TIPOS);
const corTipo=t=>(tipos().find(x=>x.n===t)||{c:'#6b7280'}).c;
const ativos=()=>S.filhos.filter(f=>(f.status||'Ativo')==='Ativo').sort(byName);
const filho=id=>S.filhos.find(f=>f.id===id);
const nomeF=id=>{const f=filho(id);return f?f.nome:''};
const valorDe=f=>f&&f.mensal!==''&&f.mensal!=null&&!isNaN(+f.mensal)?+f.mensal:+S.config.valor||0;
const pagoEm=(fid,m)=>S.mensal.find(x=>x.id===m+'_'+fid);
const inicio=()=>S.config.inicio||curYM();
const fimCob=()=>+today().slice(8)>(+S.config.venc||10)?curYM():shiftYM(curYM(),-1);
function atrasos(f){
  if((f.status||'Ativo')!=='Ativo')return[];
  let m=inicio();if(f.entrada&&f.entrada.slice(0,7)>m)m=f.entrada.slice(0,7);
  const end=fimCob(),out=[];let n=0;
  while(m<=end&&n++<120){if(!pagoEm(f.id,m))out.push(m);m=shiftYM(m,1)}
  return out;
}
const accDe=fid=>S.acesso.find(x=>x.filho===fid);
const uidOf=fid=>{const a=accDe(fid);return a&&a.entrou?fid:null};
const memOf=fid=>S.membros.find(m=>m.id===fid)||null;
const waTel=t=>{const n=String(t||'').replace(/\D/g,'');return !n?'':n.length>=12&&n.startsWith('55')?n:'55'+n};
const appPres=fid=>{const m=memOf(fid);return m&&m.pres?Object.keys(m.pres):[]};
const ultPres=fid=>S.presenca.filter(p=>p.filho===fid).map(p=>p.data).concat(appPres(fid)).sort().pop()||'';
const anyPres=()=>S.presenca.length||S.membros.some(m=>m.pres&&Object.keys(m.pres).length);
function sumido(f){
  if((f.status||'Ativo')!=='Ativo'||!anyPres())return false;
  const lim=+S.config.dias||30,u=ultPres(f.id);
  if(u)return dias(u)>lim;
  const first=S.presenca.map(p=>p.data).concat(...S.membros.map(m=>Object.keys(m.pres||{}))).sort()[0];
  return dias(first)>lim&&!(f.entrada&&dias(f.entrada)<=lim);
}
const contrib=(hid,fid)=>S.contrib.find(x=>x.id===hid+'_'+fid);
// deste ano em diante: em dezembro, as homenagens de janeiro e fevereiro já contam
const homAno=()=>S.homen.filter(h=>(h.data||'').slice(0,4)>=today().slice(0,4)).sort((a,b)=>a.data.localeCompare(b.data));
const homDeve=f=>(f.status||'Ativo')!=='Ativo'?0:homAno().filter(h=>!contrib(h.id,f.id)).reduce((s,h)=>s+(+h.valor||0),0);
const homStats=h=>{const at=ativos(),pg=S.contrib.filter(c=>c.hom===h.id);const sum=pg.reduce((s,c)=>s+(+c.valor||0),0);const falt=at.filter(f=>!contrib(h.id,f.id));const prom=at.filter(f=>{const m=memOf(f.id);return m&&m.prom&&m.prom[h.id]});return{at:at.length,pg:pg.length,sum,falt,aberto:falt.length*(+h.valor||0),prom:prom.length,promSum:prom.reduce((s,f)=>s+(+memOf(f.id).prom[h.id].v||0),0)}};
const CAT_HOM=['Flores','Velas','Comidas','Frutas','Bebidas','Decoração','Roupas / Tecidos','Outros'];
const hItens=h=>h.itens||[];
const claimsOf=(h,it)=>{const out=[];S.leva.forEach(d=>{const q=+((d.itens||{})[h.id+'_'+it.id]||0);if(q>0)out.push({nome:d.nome||'Filho',q,app:true})});Object.entries((h.atrib||{})[it.id]||{}).forEach(([fid,a])=>{if(a&&+a.q>0)out.push({nome:a.n||'Filho',q:+a.q,fid})});return out};
const got=(h,it)=>claimsOf(h,it).reduce((t,c)=>t+c.q,0);
const itensStats=h=>{const its=hItens(h);return{tot:its.length,ok:its.filter(it=>got(h,it)>=(+it.q||1)).length}};
const myLeva=()=>S.leva.find(d=>d.id===me.id)||null;
const myQ=(h,it)=>+(((myLeva()||{}).itens||{})[h.id+'_'+it.id]||0);
const pessoasHom=h=>{const m={};hItens(h).forEach(it=>claimsOf(h,it).forEach(c=>{(m[c.nome]=m[c.nome]||[]).push({n:it.n,q:c.q,un:it.un})}));return Object.entries(m).sort((a,b)=>a[0].localeCompare(b[0],'pt'))};
const qtxt=i=>`${i.q} ${i.un||''} ${i.n}`.replace(/\s+/g,' ').trim();
const levaTxt=h=>{const f=hItens(h).filter(it=>got(h,it)<(+it.q||1));return `${S.config.nome}\n${h.nome} — ${fmtD(h.data)}\n\nQuem leva o quê:\n`+(pessoasHom(h).map(([n,its])=>`• ${n}: ${its.map(qtxt).join(', ')}`).join('\n')||'(ninguém marcou ainda)')+(f.length?`\n\nAinda falta:\n`+f.map(it=>`• ${qtxt({n:it.n,un:it.un,q:(+it.q||1)-got(h,it)})}`).join('\n'):'\n\nTodos os itens estão garantidos. Axé!')};
async function setLeva(key,qty){
  if(!me.id)return;
  const cur=Object.assign({},myLeva()||{});delete cur.id;
  const itens=Object.assign({},cur.itens||{});if(qty>0)itens[key]=qty;else delete itens[key];
  return saveJa('leva',me.id,{nome:me.nome||nomeF(me.id)||'Filho',filho:me.id,itens});
}
const itemRows=(h,adm)=>{const its=hItens(h);if(!its.length)return adm?'<div class="empty">Nenhum item ainda. Cadastre acima o que a homenagem precisa (flores, velas, comidas, bebidas…) e os filhos escolhem pelo app o que vão levar.</div>':'<div class="empty">A administração ainda não cadastrou os itens desta homenagem.</div>';
  const cats=[...new Set(its.map(i=>i.cat||'Outros'))];
  return cats.map(c=>`<div class="blk"><h3>${esc(c)}</h3>${its.filter(i=>(i.cat||'Outros')===c).map(it=>{const cl=claimsOf(h,it),g=got(h,it),need=+it.q||1,mq=myQ(h,it);
   return `<div class="hi"><div class="row" style="flex-wrap:nowrap;gap:8px"><div class="grow"><b>${esc(it.n)}</b><div class="mut">${g>=need?`<span class="in">✓ garantido</span> · ${g} de ${need} ${esc(it.un||'')}`:`faltam <b class="out">${need-g}</b> de ${need} ${esc(it.un||'')}`}</div></div>${adm?`<button class="btn sm ghost" data-act="atribuir" data-h="${esc(h.id)}" data-i="${esc(it.id)}">Atribuir</button><button class="ib" data-act="delHomItem" data-h="${esc(h.id)}" data-i="${esc(it.id)}" aria-label="Excluir item">✕</button>`:`<div class="step" role="group" aria-label="Quantos você leva de ${esc(it.n)}"><button class="ib" data-act="leva" data-k="${esc(h.id+'_'+it.id)}" data-d="-1" aria-label="Levar menos" ${mq?'':'disabled'}>−</button><b>${mq}</b><button class="ib" data-act="leva" data-k="${esc(h.id+'_'+it.id)}" data-d="1" aria-label="Levar mais">+</button></div>`}</div>
   <div class="bar" style="margin:8px 0"><i style="width:${Math.min(100,g/need*100)}%"></i></div>${cl.length?`<div class="who-l">${cl.map(c=>`<span class="tag ${c.app?'blue':''}">${esc(c.nome)} · ${c.q}</span>`).join('')}</div>`:'<span class="mut">Ninguém marcou ainda.</span>'}</div>`}).join('')}</div>`).join('')};

function mesResumo(m){
  const sumL=(t,f)=>S.lanc.filter(l=>l.tipo===t&&(l.data||'').startsWith(m)&&f(l)).reduce((s,l)=>s+(+l.valor||0),0);
  const men=S.mensal.filter(x=>x.ym===m).reduce((s,x)=>s+(+x.valor||0),0);
  const hom=S.contrib.filter(c=>(c.data||'').startsWith(m)).reduce((s,c)=>s+(+c.valor||0),0);
  const lm=S.lanches.filter(l=>(l.data||'').startsWith(m));
  const lan=lm.reduce((s,l)=>s+(+l.venda||0),0),lanC=lm.reduce((s,l)=>s+(+l.custo||0),0);
  const cli=sumL('Entrada',l=>l.cat==='Jogo / Consulta'),out=sumL('Entrada',l=>l.cat!=='Jogo / Consulta');
  const sai=sumL('Saída',()=>true)+lanC,entrou=men+hom+lan+cli+out;
  return{men,hom,lan,lanC,cli,out,sai,entrou,saldo:entrou-sai};
}
const mensAtrasoTotal=()=>{let t=0,n=0;S.filhos.forEach(f=>{const a=atrasos(f);if(a.length){n++;t+=a.length*valorDe(f)}});return{t,n}};
const homAbertoTotal=()=>homAno().reduce((s,h)=>s+homStats(h).aberto,0);
const proxEv=()=>S.eventos.filter(e=>(e.data||'')>=today()).sort((a,b)=>(a.data+(a.hora||'')).localeCompare(b.data+(b.hora||'')));
const baixo=()=>S.estoque.filter(i=>(+i.qtd||0)<=(+i.min||0));
const dtBox=s=>{const d=parse(s);return d?`<div class="dt"><b>${d.getDate()}</b><small>${MES[d.getMonth()]}</small></div>`:'<div class="dt">—</div>'};
const iniciais=n=>{const w=String(n||'').split(/\s+/).filter(x=>x&&!/^(de|da|do|das|dos|e|é|terreiro|tenda|centro)$/i.test(x));return((w[0]||'')[0]||'')+((w[1]||'')[0]||'')};
const itemKey=(l,b,i,it)=>l.id+'_'+(it.id||b+'-'+i);
const claimers=key=>S.membros.filter(m=>m.itens&&m.itens[key]).map(m=>nomeF(m.id)||'Filho');

/* ---------- ícones ---------- */
const IC={
 galeria:'M4 5h16v14H4zM4 15l4.5-4.5 4 4 3-3L20 16M15.5 9.5h.01',
 inicio:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 listas:'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 8h6M9 12h6M9 16h4',
 filhos:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7.5M18 15c2.5.6 4 2.5 4 6',
 calendario:'M4 6h16v15H4zM4 10h16M9 3v5M15 3v5M8 14h2M12 14h2M8 17h2M12 17h2',
 mais:'M4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M10.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M16.8 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0',
 mensalidades:'M3 7h18v12H3zM3 11h18M7 15h3',
 homenagens:'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z',
 lanches:'M4 11h16M5 11c0-4 3-7 7-7s7 3 7 7M4 15h16l-1 4H5z',
 financeiro:'M12 3v18M17 7c0-2-2-3-5-3s-5 1.5-5 3.5S9 11 12 11.5s5 1.5 5 3.5-2 3.5-5 3.5-5-1-5-3',
 estoque:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9',
 acesso:'M8 11V8a4 4 0 0 1 8 0v3M5 11h14v10H5zM12 15v2',
 ajustes:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4'
};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const NAV=[['inicio','Início','Casa'],['calendario','Calendário','Casa'],['homenagens','Homenagens','Casa'],['galeria','Galeria de fotos','Casa'],['filhos','Filhos','Pessoas'],['acesso','Acesso dos filhos','Pessoas'],['mensalidades','Mensalidades','Dinheiro'],['lanches','Lanches','Dinheiro'],['financeiro','Financeiro','Dinheiro'],['listas','Listas de obrigação','Materiais'],['estoque','Estoque','Materiais'],['ajustes','Ajustes','Sistema']];
const FNAV=[['inicio','Início'],['calendario','Agenda'],['homenagens','Homenagens'],['listas','Listas'],['galeria','Fotos']];
const TABS=['inicio','calendario','homenagens','filhos','mais'];
const PARENT={filho:'filhos',lista:'listas',homenagem:'homenagens'};
const tabOf=v=>{const p=PARENT[v]||v;return TABS.includes(p)?p:'mais'};
const DESC={galeria:'Fotos e vídeos de homenagens, giras, batuques e obrigações',acesso:'Enviar o link de cada um pelo WhatsApp',mensalidades:'Quem pagou em cada mês',lanches:'Vendas e lucro para a casa',financeiro:'Entradas, saídas e saldo',listas:'Itens de cada obrigação',estoque:'Velas, ervas, bebidas',ajustes:'Dados da casa e tipos de evento'};
const asFilho=()=>!me.admin||preview;
function route(){const h=location.hash.slice(1);const m=h.match(/^(filho|lista|homenagem)-([a-z0-9_]+)$/i);if(m)return{v:m[1],id:m[2]};const ok=asFilho()?FNAV.map(n=>n[0]):[...NAV.map(n=>n[0]),'mais'];return{v:ok.includes(h)?h:'inicio'}}

const hdr=(icon,title,acts)=>`<header class="hdr"><svg class="sw"><use href="#sword"/></svg><svg class="w" viewBox="0 0 400 60" preserveAspectRatio="none"><use href="#waves"/></svg><div class="ic">${svg(icon)}</div><div><small>${esc(S.config.nome)}</small><h1>${esc(title)}</h1></div>${acts?`<div class="acts">${acts}</div>`:''}</header>`;
const heroArt=`<svg class="pp"><use href="#pipe"/></svg><svg class="tc"><use href="#terco"/></svg><svg class="sw2"><use href="#sword"/></svg><svg class="st" style="left:22%;top:96px"><use href="#star"/></svg><svg class="st" style="right:30%;top:34px;width:9px"><use href="#star"/></svg><svg class="st" style="left:12%;bottom:64px;width:8px"><use href="#star"/></svg><svg class="w" viewBox="0 0 400 60" preserveAspectRatio="none" style="height:70px"><use href="#waves"/></svg>`;
const monthNav=()=>`<div class="month"><button data-act="mes" data-k="-1" aria-label="Mês anterior">‹</button><b>${esc(ymLabel(ym))}</b><button data-act="mes" data-k="1" aria-label="Próximo mês">›</button></div>`;
const saud=()=>{const h=new Date().getHours();return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'};
const hoje=()=>{const d=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});return d.charAt(0).toUpperCase()+d.slice(1)};

/* ---------- formulário genérico ---------- */
function openForm(title,fields,vals,cb,delCb){
  vals=vals||{};
  $('#dlg').innerHTML=`<h2>${esc(title)}</h2><form id="frm"><div class="fg">${fields.map(f=>{
    const v=vals[f.k]??f.d??'';const cls=f.full?' class="full"':'';const req=f.req?' required':'';
    let inp;
    if(f.t==='select')inp=`<select name="${f.k}"${req}>${f.o.map(o=>{const ov=typeof o==='object'?o.v:o,ol=typeof o==='object'?o.l:o;return `<option value="${esc(ov)}"${String(ov)===String(v)?' selected':''}>${esc(ol)}</option>`}).join('')}</select>`;
    else if(f.t==='textarea')inp=`<textarea name="${f.k}"${f.ph?` placeholder="${esc(f.ph)}"`:''}>${esc(v)}</textarea>`;
    else inp=`<input name="${f.k}" type="${f.t||'text'}"${f.t==='number'?' step="any" inputmode="decimal"':''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(v)}"${req}>`;
    return `<label${cls}>${esc(f.l)}${inp}</label>`}).join('')}</div>
    <div class="row">${delCb?'<button type="button" class="btn danger" id="fdel" style="margin-right:auto">Excluir</button>':''}<button type="button" class="btn ghost" id="fcancel">Cancelar</button><button class="btn">Salvar</button></div></form>`;
  $('#ov').classList.add('open');
  const first=$('#frm [name]');first&&first.focus();
  $('#frm').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.target);const o={};
    fields.forEach(f=>{let x=fd.get(f.k);if(f.t==='number')x=x===''||x==null?'':+String(x).replace(',','.');o[f.k]=typeof x==='string'?x.trim():x});
    if(await cb(o)!==false)closeForm()});
  $('#fcancel').onclick=closeForm;
  if(delCb)$('#fdel').onclick=()=>confirmBox('Excluir este registro? Essa ação não pode ser desfeita.',delCb);
}
function closeForm(){$('#ov').classList.remove('open');$('#dlg').innerHTML='';$('#dlg').classList.remove('wide');const v=document.querySelector('#dlg video');v&&v.pause()}
function confirmBox(msg,yes,label){
  $('#dlg').innerHTML=`<h2>Confirmar</h2><p>${esc(msg)}</p><div class="row"><button class="btn ghost" id="cn">Cancelar</button><button class="btn" style="background:var(--bad)" id="cy">${esc(label||'Excluir')}</button></div>`;
  $('#ov').classList.add('open');$('#cn').onclick=closeForm;$('#cy').onclick=()=>{closeForm();yes()};
}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeForm()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeForm()});
const copy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);toast(ok)}catch(e){$('#dlg').innerHTML=`<h2>Copie o texto</h2><textarea class="inp" style="width:100%;min-height:240px;padding:10px">${esc(txt)}</textarea><div class="row"><button class="btn" id="cn">Fechar</button></div>`;$('#ov').classList.add('open');$('#cn').onclick=closeForm}};

/* ---------- campos ---------- */
const filhoOpts=vazio=>[...(vazio?[{v:'',l:vazio}]:[]),...S.filhos.filter(f=>f.status!=='Desligado').sort(byName).map(f=>({v:f.id,l:f.nome}))];
const F_FILHO=()=>[
 {k:'nome',l:'Nome',req:1,full:1},{k:'tel',l:'Telefone / WhatsApp',t:'tel'},{k:'nasc',l:'Data de nascimento',t:'date'},
 {k:'orixa',l:'Orixá de cabeça',t:'select',o:ORIXAS},{k:'junto',l:'Juntó / segundo orixá'},
 {k:'guias',l:'Guias e entidades de trabalho',full:1,ph:'Ex.: Caboclo Sete Flechas, Vovó Maria Conga…'},
 {k:'cargo',l:'Função na casa',t:'select',o:CARGOS},{k:'status',l:'Situação',t:'select',o:STATUS,d:'Ativo'},
 {k:'entrada',l:'Entrada na casa',t:'date'},{k:'obrig',l:'Última obrigação',t:'date'},
 {k:'mensal',l:'Mensalidade própria (R$) — vazio usa o padrão',t:'number',full:1},
 {k:'obs',l:'Observações (preceitos, saúde, contato de emergência…)',t:'textarea',full:1}];
const F_EV=()=>[{k:'titulo',l:'Título',req:1,full:1,ph:'Ex.: Gira de Preto Velho'},{k:'tipo',l:'Tipo',t:'select',o:tipos().map(t=>t.n)},{k:'data',l:'Data',t:'date',req:1},{k:'hora',l:'Horário',t:'time'},{k:'resp',l:'Responsável',full:1},{k:'obs',l:'Observações (os filhos também veem)',t:'textarea',full:1}];
const F_HOM=()=>[{k:'nome',l:'Homenagem',req:1,full:1,ph:'Ex.: Festa de Iemanjá'},{k:'data',l:'Data',t:'date',req:1},{k:'valor',l:'Contribuição sugerida por filho (R$)',t:'number',req:1},{k:'obs',l:'Observações (os filhos também veem)',t:'textarea',full:1}];
const F_LAN=()=>[{k:'desc',l:'Descrição',req:1,full:1,ph:'Ex.: Lanches da gira de Ogum'},{k:'data',l:'Data',t:'date',req:1,d:today()},{k:'resp',l:'Quem organizou'},{k:'venda',l:'Total vendido (R$)',t:'number',req:1},{k:'custo',l:'Gasto com ingredientes (R$)',t:'number',d:0},{k:'obs',l:'Observações',t:'textarea',full:1}];
const F_LANC=t=>[{k:'desc',l:'Descrição',req:1,full:1},{k:'cat',l:'Categoria',t:'select',o:t==='Entrada'?CAT_IN:CAT_OUT},{k:'valor',l:'Valor (R$)',t:'number',req:1},{k:'data',l:'Data',t:'date',req:1},{k:'obs',l:'Observação',full:1}];
const F_EST=()=>[{k:'item',l:'Item',req:1,full:1},{k:'cat',l:'Categoria',t:'select',o:CAT_EST},{k:'un',l:'Unidade (un, kg, maço…)',d:'un'},{k:'qtd',l:'Quantidade atual',t:'number',d:0},{k:'min',l:'Mínimo para repor',t:'number',d:0},{k:'obs',l:'Fornecedor / observação',full:1}];
const F_LISTA=()=>[{k:'titulo',l:'Obrigação / ocasião',req:1,full:1,ph:'Ex.: Amaci, Festa de Iemanjá'},{k:'filho',l:'Filho(a)',t:'select',o:filhoOpts('Casa toda (todos os filhos veem)')},{k:'data',l:'Data',t:'date'}];

/* =================== TELAS DA ADMINISTRAÇÃO =================== */
const V={};
V.inicio=()=>{
  if(!S.filhos.length)return primeirosPassos();
  const sum=ativos().filter(sumido),ma=mensAtrasoTotal(),ha=homAbertoTotal(),r=mesResumo(curYM()),pe=proxEv().slice(0,5);
  const mm=today().slice(5,7),aniv=S.filhos.filter(f=>(f.nasc||'').slice(5,7)===mm&&f.status!=='Desligado').sort((a,b)=>(a.nasc||'').slice(8).localeCompare((b.nasc||'').slice(8)));

  return `<header class="hdr hero">${heroArt}<div class="mono">${esc(iniciais(S.config.nome).toUpperCase())}</div><small style="margin-top:14px">${esc(S.config.nome)}</small><h1>${saud()}${S.config.sacerdote?`,<i>${esc(S.config.sacerdote)}</i>`:''}</h1><p>${esc(hoje())}</p></header>
  <div class="wrap"><div class="kpis over">
   <a class="kpi li" href="#filhos" data-chip="sumidos" style="--c:#c2410c"><b>${sum.length}</b><span>${sum.length===1?'filho sumido':'filhos sumidos'} (+${esc(S.config.dias||30)} dias sem presença)</span></a>
   <a class="kpi li" href="#mensalidades" style="--c:var(--sea)"><b>${brl(ma.t)}</b><span>${ma.n} ${ma.n===1?'filho':'filhos'} com mensalidade atrasada</span></a>
   <a class="kpi li" href="#homenagens" style="--c:#7b4bc4"><b>${brl(ha)}</b><span>a receber das homenagens</span></a>
   <a class="kpi li" href="#financeiro" style="--c:var(--green)"><b class="${r.saldo<0?'out':''}">${brl(r.saldo)}</b><span>saldo de ${MES[+today().slice(5,7)-1]} (entrou ${brl(r.entrou)})</span></a>
  </div>
  ${(()=>{const hs=homAno().filter(h=>(h.data||'')>=today()).slice(0,3);return hs.length?`<h2 class="sec">Próximas homenagens</h2><div class="split">${hs.map(h=>{const st=homStats(h),is=itensStats(h);return `<a class="card li" href="#homenagem-${esc(h.id)}" style="display:block"><div class="row" style="flex-wrap:nowrap">${dtBox(h.data)}<div class="grow"><b>${esc(h.nome)}</b><div class="mut">${is.tot?`${is.ok} de ${is.tot} itens garantidos`:'sem lista de itens'} · ${st.pg} de ${st.at} pagaram</div></div><span class="mut">›</span></div></a>`}).join('')}</div>`:''})()}
  <h2 class="sec">Próximos na agenda</h2>
  ${pe.length?`<div class="card" style="padding:4px 16px"><ul class="list">${pe.map(e=>{const nv=S.membros.filter(m=>m.vou&&m.vou[e.id]).length;return `<li><a class="li row grow" href="#calendario" data-day="${esc(e.data)}" style="flex-wrap:nowrap">${dtBox(e.data)}<div class="grow"><b>${esc(e.titulo)}</b><div class="mut"><span class="dot" style="background:${esc(corTipo(e.tipo))}"></span> ${esc(e.tipo||'')}${e.hora?' · '+esc(e.hora):''}${nv?` · ${nv} confirmaram`:''}</div></div><span class="mut">›</span></a></li>`}).join('')}</ul></div>`:'<div class="empty">Nenhum evento marcado. <a href="#calendario">Abrir o calendário</a></div>'}
  <div class="split" style="margin-top:14px">
   <section class="card"><h2>Sumidos <a href="#filhos" data-chip="sumidos">ver todos</a></h2>${sum.length?`<ul class="list">${sum.slice(0,6).map(f=>{const u=ultPres(f.id);return `<li><a class="li grow" href="#filho-${esc(f.id)}"><b>${esc(f.nome)}</b><div class="mut">${u?'Última presença '+esc(fmtD(u))+' ('+dias(u)+' dias)':'Sem presença registrada'}</div></a></li>`}).join('')}</ul>`:`<p class="mut">${anyPres()?'Todo mundo tem aparecido. Axé!':'Marque a presença nas giras pelo calendário (ou deixe os filhos marcarem pelo app) para acompanhar quem está sumido.'}</p>`}</section>
   <section class="card"><h2>Aniversariantes do mês</h2>${aniv.length?`<ul class="list">${aniv.map(f=>`<li>${dtBox(today().slice(0,4)+(f.nasc||'').slice(4))}<a class="li grow" href="#filho-${esc(f.id)}"><b>${esc(f.nome)}</b></a></li>`).join('')}</ul>`:'<p class="mut">Ninguém faz aniversário este mês, ou as datas de nascimento ainda não foram preenchidas.</p>'}</section>
   ${baixo().length?`<section class="card"><h2>Estoque para repor <a href="#estoque">abrir</a></h2><ul class="list">${baixo().slice(0,6).map(i=>`<li><span class="grow">${esc(i.item)}</span><span class="tag bad">${esc(i.qtd)} ${esc(i.un||'')}</span></li>`).join('')}</ul></section>`:''}
  </div></div>`;
};

V.filhos=()=>{
  const ql=q.toLowerCase();
  let list=S.filhos.slice().sort(byName).filter(f=>!ql||[f.nome,f.orixa,f.tel,f.guias].join(' ').toLowerCase().includes(ql));
  const fl={todos:f=>f.status!=='Desligado',devendo:f=>atrasos(f).length||homDeve(f)>0,sumidos:sumido,app:f=>!!uidOf(f.id),afastados:f=>f.status==='Afastado',desligados:f=>f.status==='Desligado'};
  list=list.filter(fl[chip]||fl.todos);
  const C=[['todos','Todos'],['devendo','Devendo'],['sumidos','Sumidos'],['app','Com acesso ao app'],['afastados','Afastados'],['desligados','Desligados']];
  return hdr('filhos','Filhos',`<button class="btn light" data-act="novoFilho">+ Novo</button>`)+`<div class="wrap">
  <div class="card"><div class="tools" style="margin-bottom:10px"><input id="q" type="search" placeholder="Buscar filho pelo nome…" value="${esc(q)}" aria-label="Buscar filho"></div>
  <div class="chips">${C.map(([k,l])=>`<button class="chip ${chip===k?'on':''}" data-act="chip" data-v="${k}">${l}</button>`).join('')}</div></div>
  <p class="mut" style="margin:14px 4px 8px">${list.length} ${list.length===1?'pessoa':'pessoas'} · ${ativos().length} ativos na casa</p>
  ${list.length?`<div class="card" style="padding:4px 16px"><ul class="list">${list.map(f=>{const a=atrasos(f),hd=homDeve(f);return `<li><a class="li row grow" href="#filho-${esc(f.id)}" style="flex-wrap:nowrap;gap:12px"><div style="width:40px;height:40px;border-radius:12px;background:var(--soft);color:var(--sea2);display:grid;place-items:center;font:600 15px Lora;flex:none">${esc(iniciais(f.nome).toUpperCase())}</div><div class="grow"><b>${esc(f.nome)}</b><div class="row" style="gap:6px;margin-top:3px">${f.status==='Afastado'?'<span class="tag warn">Afastado</span>':f.status==='Desligado'?'<span class="tag">Desligado</span>':a.length?`<span class="tag bad">${a.length} ${a.length===1?'mês':'meses'} em atraso</span>`:'<span class="tag ok">Mensalidade em dia</span>'}${hd?`<span class="tag warn">Homenagens ${brl(hd)}</span>`:''}${sumido(f)?'<span class="tag bad">Sumido</span>':''}${uidOf(f.id)?'<span class="tag blue">App</span>':''}</div></div><span class="mut">›</span></a></li>`}).join('')}</ul></div>`:`<div class="empty">${S.filhos.length?'Ninguém nesse filtro.':'Nenhum filho cadastrado ainda.'}</div>`}</div>`;
};

V.filho=id=>{
  const f=filho(id);if(!f)return hdr('filhos','Filhos')+'<div class="wrap"><div class="empty">Cadastro não encontrado. <a href="#filhos">Voltar</a></div></div>';
  const a=atrasos(f),hd=homDeve(f),u=ultPres(f.id),mem=memOf(f.id);
  const T=[['dados','Dados'],['mensalidade','Mensalidade'],['homenagens','Homenagens'],['historico','Histórico'],['presenca','Presença']];
  let body='';
  if(fTab==='dados'){body=`<form id="fdados" class="card"><h2>Dados do filho</h2><div class="fg">${F_FILHO().map(x=>{const v=f[x.k]??x.d??'';const cls=x.full?' class="full"':'';let inp;if(x.t==='select')inp=`<select name="${x.k}">${x.o.map(o=>`<option${o===v?' selected':''}>${esc(o)}</option>`).join('')}</select>`;else if(x.t==='textarea')inp=`<textarea name="${x.k}">${esc(v)}</textarea>`;else inp=`<input name="${x.k}" type="${x.t||'text'}"${x.t==='number'?' step="any" inputmode="decimal"':''}${x.ph?` placeholder="${esc(x.ph)}"`:''} value="${esc(v)}"${x.req?' required':''}>`;return `<label${cls}>${esc(x.l)}${inp}</label>`}).join('')}</div><div class="row frow"><button type="button" class="btn danger" data-act="delFilho" data-id="${esc(f.id)}" style="margin-right:auto">Excluir cadastro</button><button class="btn">Salvar dados</button></div></form>`}
  else if(fTab==='mensalidade'){const st=inicio();body=`<div class="card"><h2>Mensalidades <span class="row" style="gap:4px"><button class="ib" data-act="fYear" data-k="-1" aria-label="Ano anterior">‹</button><b style="font:600 16px Inter">${fYear}</b><button class="ib" data-act="fYear" data-k="1" aria-label="Próximo ano">›</button></span></h2><p class="mut" style="margin-top:-4px">Valor: ${brl(valorDe(f))} por mês. Toque no mês para marcar ou desmarcar o pagamento.</p><div class="months">${Array.from({length:12},(_,i)=>{const m=fYear+'-'+pad(i+1),p=pagoEm(f.id,m),late=a.includes(m),fut=m>fimCob()||m<st;return `<button class="${p?'p':late?'a':fut?'f':''}" data-act="pagarM" data-id="${esc(f.id)}" data-ym="${m}"><b>${MES[i]}</b>${p?'✓ '+brl(p.valor):late?'Atrasada':m<st?'—':'A vencer'}</button>`}).join('')}</div></div>`}
  else if(fTab==='homenagens'){const hs=S.homen.filter(h=>(h.data||'').slice(0,4)===String(fYear)).sort((x,y)=>(x.data||'').localeCompare(y.data||''));body=`<div class="card"><h2>Homenagens de ${fYear} <span class="row" style="gap:4px"><button class="ib" data-act="fYear" data-k="-1" aria-label="Ano anterior">‹</button><button class="ib" data-act="fYear" data-k="1" aria-label="Próximo ano">›</button></span></h2>${hs.length?`<ul class="list">${hs.map(h=>{const c=contrib(h.id,f.id),p=mem&&mem.prom&&mem.prom[h.id];return `<li>${dtBox(h.data)}<div class="grow"><b>${esc(h.nome)}</b><div class="mut">Sugerido ${brl(h.valor)}${p?` · <span style="color:var(--green2)">disse que vai dar ${brl(p.v)}${p.obs?' — '+esc(p.obs):''}</span>`:''}</div></div><button class="btn sm pay ${c?'on':'ghost'}" data-act="contrib" data-h="${esc(h.id)}" data-id="${esc(f.id)}">${c?'✓ '+brl(c.valor):'Marcar pago'}</button></li>`}).join('')}</ul>`:'<p class="mut">Nenhuma homenagem cadastrada neste ano. <a href="#homenagens">Cadastrar homenagens</a></p>'}</div>`}
  else if(fTab==='historico'){const hs=S.hist.filter(h=>h.filho===f.id).sort((x,y)=>(y.data||'').localeCompare(x.data||''));body=`<form id="fhist" class="card"><h2>Novo registro</h2><div class="fg"><label>Data<input type="date" name="data" value="${today()}" required></label><label class="full">O que aconteceu<textarea name="texto" required placeholder="Ex.: Fez amaci, passou para a corrente de incorporação…"></textarea></label></div><div class="row frow"><button class="btn">Adicionar ao histórico</button></div></form>${hs.length?`<div class="card"><ul class="list">${hs.map(h=>`<li style="align-items:flex-start">${dtBox(h.data)}<div class="grow" style="white-space:pre-wrap">${esc(h.texto)}</div><button class="ib" data-act="delHist" data-id="${esc(h.id)}" aria-label="Excluir registro">✕</button></li>`).join('')}</ul></div>`:''}`}
  else{const off=S.presenca.filter(p=>p.filho===f.id).map(p=>({d:p.data,id:p.id,ev:p.evento,src:'casa'}));const ap=mem&&mem.pres?Object.entries(mem.pres).filter(([d])=>!off.some(o=>o.d===d)).map(([d,ev])=>({d,ev,src:'app'})):[];const ps=off.concat(ap).sort((x,y)=>y.d.localeCompare(x.d));
   body=`<form id="fpres" class="card"><h2>Registrar presença</h2><div class="row"><input class="inp" type="date" name="data" value="${today()}" required aria-label="Data"><button class="btn">Marcar presente</button></div></form><div class="card"><h2>Presenças <span class="mut" style="font:500 14px Inter">${ps.length} no total</span></h2>${ps.length?`<ul class="list">${ps.map(p=>{const e=S.eventos.find(x=>x.id===p.ev);return `<li>${dtBox(p.d)}<div class="grow"><b>${esc(e?e.titulo:'Presença na casa')}</b><div class="mut">${esc(fmtD(p.d))}${p.src==='app'?' · marcada pelo próprio filho no app':''}</div></div>${p.src==='casa'?`<button class="ib" data-act="delPres" data-id="${esc(p.id)}" aria-label="Remover presença">✕</button>`:''}</li>`}).join('')}</ul>`:'<p class="mut">Nenhuma presença registrada.</p>'}</div>`}
  return hdr('filhos','Filhos')+`<div class="wrap"><a class="btn ghost sm" href="#filhos" style="border-radius:99px;color:var(--sea2);margin-bottom:12px">‹ Todos os filhos</a>
  <div class="card"><h2 style="font-size:25px">${esc(f.nome)}</h2>
  <p class="mut" style="margin:-4px 0 12px">Mensalidade: ${a.length?`<b class="out">${a.length} em atraso (${brl(a.length*valorDe(f))})</b>`:'<b class="in">em dia ✓</b>'} · Homenagens: ${hd?`<b class="out">deve ${brl(hd)}</b>`:'<b class="in">em dia ✓</b>'}<br>Última presença: ${u?`${esc(fmtD(u))} (${dias(u)} dias)`:'sem registro'} · App: ${uidOf(f.id)?'<b class="in">com acesso</b>':'sem acesso'}${f.tel?` · <a href="https://wa.me/${esc(waTel(f.tel))}" style="color:var(--sea2)">${esc(f.tel)}</a>`:''}</p>
  <div class="chips">${T.map(([k,l])=>`<button class="chip ${fTab===k?'on':''}" data-act="fTab" data-v="${k}">${l}</button>`).join('')}</div></div>${body}</div>`;
};

const evFotos=e=>{const fs=fotosDe('evento',e.id);const pode=podeEnviar()&&(e.data||'')<=today();if(!fs.length&&!pode)return '';return `<div class="evf">${fs.length?galGrid(fs.slice(0,8)):''}${pode?`<button class="btn sm ghost" data-act="enviarFotos" data-album="evento" data-ref="${esc(e.id)}" style="margin-top:8px">+ Fotos ${fs.length?'('+fs.length+')':''}</button>`:''}</div>`};
const calGrid=()=>{
  const [Y,M]=calYM.split('-').map(Number),first=new Date(Y,M-1,1).getDay(),nd=new Date(Y,M,0).getDate();
  const evs=S.eventos.filter(e=>(e.data||'').startsWith(calYM));
  let cells='';for(let i=0;i<first;i++)cells+='<span></span>';
  for(let d=1;d<=nd;d++){const ds=calYM+'-'+pad(d),de=evs.filter(e=>e.data===ds);cells+=`<button class="${ds===today()?'today':''} ${ds===calDay?'sel':''}" data-act="day" data-v="${ds}" aria-label="${d} ${MES[M-1]}${de.length?', '+de.length+' evento(s)':''}">${d}<span class="ds">${de.slice(0,3).map(e=>`<i style="background:${ds===calDay?'#fff':esc(corTipo(e.tipo))}"></i>`).join('')}</span></button>`}
  return `<div class="card"><div class="calnav"><button data-act="calMes" data-k="-1" aria-label="Mês anterior">‹</button><b>${esc(ymLabel(calYM).replace(' de ',' '))}</b><button data-act="calMes" data-k="1" aria-label="Próximo mês">›</button></div>
  <div class="cal">${['D','S','T','Q','Q','S','S'].map(w=>`<span class="wd">${w}</span>`).join('')}${cells}</div>
  <div class="legend">${tipos().map(t=>`<span><i class="dot" style="background:${esc(t.c)}"></i>${esc(t.n)}</span>`).join('')}</div></div>`;
};
V.calendario=()=>{
  const dayEv=S.eventos.filter(e=>e.data===calDay).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
  return hdr('calendario','Calendário',`<button class="btn light" data-act="novoEvento">+ Evento</button>`)+`<div class="wrap"><div class="split" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">${calGrid()}
  <div><h2 class="sec" style="margin-top:4px">Eventos em ${esc(fmtD(calDay))}</h2>
  ${dayEv.length?dayEv.map(e=>{const np=S.presenca.filter(p=>p.data===e.data).length,napp=S.membros.filter(m=>m.pres&&m.pres[e.data]).length,nv=S.membros.filter(m=>m.vou&&m.vou[e.id]).length;return `<div class="card"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="dot" style="background:${esc(corTipo(e.tipo))};margin-top:8px"></span><div class="grow"><b style="font-size:17px">${esc(e.titulo)}</b><div class="mut">${esc(e.tipo||'')}${e.hora?' · '+esc(e.hora):''}${e.resp?' · '+esc(e.resp):''}</div>${e.obs?`<p style="margin:6px 0 0;white-space:pre-wrap">${esc(e.obs)}</p>`:''}<div class="mut" style="margin-top:6px">${nv} confirmaram que vão · ${napp} marcaram presença pelo app</div></div><button class="ib" data-act="editEvento" data-id="${esc(e.id)}" aria-label="Editar evento">✎</button></div><div class="row" style="margin-top:12px"><button class="btn sm" data-act="presenca" data-id="${esc(e.id)}">Lista de presença (${np})</button></div>${evFotos(e)}</div>`}).join(''):'<p class="mut">Nenhum evento neste dia.</p>'}
  <button class="btn ghost" style="margin-top:14px;width:100%" data-act="novoEvento" data-day="${esc(calDay)}">+ Novo evento em ${esc(fmtD(calDay))}</button></div></div></div>`;
};

V.listas=()=>{
  const ls=S.listas.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||''));
  return hdr('listas','Lista de obrigação',`<button class="btn light" data-act="novaLista">+ Nova lista</button>`)+`<div class="wrap">
  ${ls.length?`<div class="split">${ls.map(l=>{const t=(l.blocos||[]).flatMap(b=>b.itens||[]),ok=t.filter(i=>i.ok).length;return `<a class="card li" href="#lista-${esc(l.id)}" style="display:block;margin:0"><b style="font:600 19px Lora">${esc(l.titulo)}</b><div class="mut">${esc(l.filho?nomeF(l.filho):'Casa toda')}${l.data?' · '+esc(fmtD(l.data)):''}</div><div class="bar" style="margin:12px 0 6px"><i style="width:${t.length?ok/t.length*100:0}%"></i></div><span class="mut">${ok} de ${t.length} itens separados</span></a>`}).join('')}</div>`:'<div class="empty">Nenhuma lista ainda. Crie a lista de itens de uma obrigação, separada por orixá ou entidade. Listas da "casa toda" aparecem para todos os filhos marcarem o que vão levar.</div>'}</div>`;
};
V.lista=id=>{
  const l=S.listas.find(x=>x.id===id);if(!l)return hdr('listas','Lista de obrigação')+'<div class="wrap"><div class="empty">Lista não encontrada. <a href="#listas">Voltar</a></div></div>';
  const bs=l.blocos||[];
  return hdr('listas','Lista de obrigação')+`<div class="wrap"><a class="btn ghost sm" href="#listas" style="border-radius:99px;color:var(--sea2);margin-bottom:12px">‹ Todas as listas</a>
  <div class="card"><h2 style="font-size:25px;color:var(--sea2)">${esc(l.titulo)}</h2><p style="margin:-4px 0 12px"><b>Filho(a):</b> ${esc(l.filho?nomeF(l.filho):'Casa toda')}${l.data?` · <b>Data:</b> ${esc(fmtD(l.data))}`:''}</p>
  <div class="row"><button class="btn" data-act="pdfLista" data-id="${esc(l.id)}">Baixar PDF</button><button class="btn ghost" data-act="txtLista" data-id="${esc(l.id)}">Copiar texto</button><button class="btn ghost" data-act="editLista" data-id="${esc(l.id)}">Editar dados</button><button class="btn ghost" data-act="dupLista" data-id="${esc(l.id)}">Duplicar</button></div>
  <p class="mut" style="margin:12px 0 0">A caixinha marca o que a casa já separou. Os nomes em verde são dos filhos que marcaram pelo app que vão levar.</p></div>
  <div style="margin-top:14px">${bs.map((b,bi)=>`<div class="blk"><h3>${esc(b.nome)}<button class="ib" data-act="delBloco" data-b="${bi}" aria-label="Excluir bloco">✕</button></h3>
   ${(b.itens||[]).map((it,ii)=>{const cl=claimers(itemKey(l,bi,ii,it));return `<div class="it ${it.ok?'done':''}"><input type="checkbox" ${it.ok?'checked':''} data-act="okItem" data-b="${bi}" data-i="${ii}" aria-label="Separado: ${esc(it.n)}"><span class="n grow">${esc(it.n)}</span><span class="q">${esc(it.q||'')}</span><button class="ib" data-act="delItem" data-b="${bi}" data-i="${ii}" aria-label="Excluir item">✕</button>${cl.length?`<span class="who-t">Vai levar: ${cl.map(esc).join(', ')}</span>`:''}</div>`}).join('')}
   <form class="addf" data-b="${bi}"><input name="n" placeholder="Item (ex.: Vela branca)" required aria-label="Item"><input name="q" placeholder="Qtd." aria-label="Quantidade"><button class="btn sm">Adicionar</button></form></div>`).join('')}</div>
  <form id="addBloco" class="card row" style="margin-top:14px"><input class="inp grow" name="nome" list="dlB" placeholder="Novo bloco: orixá ou entidade (ex.: Iemanjá, Pretos Velhos)" required aria-label="Novo bloco"><datalist id="dlB">${[...ORIXAS.slice(1),...ENTIDADES].map(o=>`<option value="${esc(o)}">`).join('')}</datalist><button class="btn blue">+ Bloco</button></form>
  ${fotosStrip('obrigacao',l.id)}<div class="row" style="margin-top:14px"><button class="btn danger" data-act="delLista" data-id="${esc(l.id)}">Excluir lista</button></div></div>`;
};

V.mais=()=>hdr('mais','Mais')+`<div class="wrap">${['Casa','Pessoas','Dinheiro','Materiais','Sistema'].map(g=>{const it=NAV.filter(n=>n[2]===g&&!TABS.includes(n[0]));return it.length?`<h2 class="sec">${g}</h2><div class="tiles">${it.map(([k,l])=>`<a class="tile" href="#${k}">${svg(k)}<b>${l}</b><span class="mut">${DESC[k]||''}</span></a>`).join('')}</div>`:''}).join('')}
 <p class="mut" style="margin:18px 4px">${bd.demo?'Demonstração: os dados não são salvos.':'Os dados ficam salvos e sincronizados.'}</p></div>`;

V.mensalidades=()=>{
  const at=ativos(),pg=at.filter(f=>pagoEm(f.id,ym)),rec=S.mensal.filter(x=>x.ym===ym).reduce((s,x)=>s+(+x.valor||0),0);
  const falta=at.filter(f=>!pagoEm(f.id,ym)).reduce((s,f)=>s+valorDe(f),0),ma=mensAtrasoTotal();
  const ql=q.toLowerCase(),list=at.filter(f=>!ql||f.nome.toLowerCase().includes(ql)).filter(f=>chip==='todos'||(chip==='pagos'?pagoEm(f.id,ym):!pagoEm(f.id,ym)));
  return hdr('mensalidades','Mensalidades',monthNav())+`<div class="wrap">
  <div class="kpis"><div class="kpi dark"><b>${pg.length} de ${at.length}</b><span>pagaram em ${esc(ymLabel(ym))}</span></div><div class="kpi" style="--c:var(--ok)"><b class="in">${brl(rec)}</b><span>recebido no mês</span></div><div class="kpi"><b>${brl(falta)}</b><span>falta receber no mês</span></div><div class="kpi" style="--c:var(--bad)"><b>${brl(ma.t)}</b><span>atrasado no total (${ma.n} filhos)</span></div></div>
  <div class="card"><div class="tools" style="margin-bottom:10px"><input id="q" type="search" placeholder="Buscar filho…" value="${esc(q)}" aria-label="Buscar"><button class="btn ghost" data-act="copiaPend">Copiar pendentes</button></div>
  <div class="chips">${[['todos','Todos'],['pendentes','Pendentes'],['pagos','Pagos']].map(([k,l])=>`<button class="chip ${chip===k?'on':''}" data-act="chip" data-v="${k}">${l}</button>`).join('')}</div>
  <p class="mut" style="margin:10px 0 0">Vencimento dia ${esc(S.config.venc)} · valor padrão ${brl(S.config.valor)} · cobrando desde ${esc(ymLabel(inicio()))}</p></div>
  ${list.length?`<div class="card" style="padding:4px 16px"><ul class="list">${list.map(f=>{const p=pagoEm(f.id,ym),a=atrasos(f);return `<li><a class="li grow" href="#filho-${esc(f.id)}"><b>${esc(f.nome)}</b><div class="mut">${p?'Pago em '+esc(fmtD(p.data)):brl(valorDe(f))}${a.length?` · <span class="out">${a.length} ${a.length===1?'mês':'meses'} em atraso</span>`:''}</div></a><button class="btn sm pay ${p?'on':'ghost'}" data-act="pagar" data-id="${esc(f.id)}" aria-pressed="${!!p}">${p?'✓ Pago':'Marcar pago'}</button></li>`}).join('')}</ul></div>`:'<div class="empty">Ninguém nesse filtro.</div>'}</div>`;
};

V.homenagens=()=>{
  const y=String(fYear),hs=S.homen.filter(h=>(h.data||'').slice(0,4)===y).sort((a,b)=>(a.data||'').localeCompare(b.data||''));
  const tot=hs.reduce((t,h)=>t+homStats(h).sum,0),ab=hs.reduce((t,h)=>t+homStats(h).aberto,0);
  return hdr('homenagens','Homenagens',`<div class="month"><button data-act="fYear" data-k="-1" aria-label="Ano anterior">‹</button><b style="min-width:70px">${y}</b><button data-act="fYear" data-k="1" aria-label="Próximo ano">›</button></div><button class="btn light" data-act="novaHom">+ Nova</button>`)+`<div class="wrap">
  <div class="kpis"><div class="kpi dark"><b>${brl(tot)}</b><span>arrecadado em ${y}</span></div><div class="kpi" style="--c:#7b4bc4"><b>${brl(ab)}</b><span>em aberto</span></div><div class="kpi"><b>${hs.length}</b><span>homenagens no ano</span></div></div>
  ${hs.length?`<div class="split">${hs.map(h=>{const st=homStats(h),is=itensStats(h);return `<a class="card li" href="#homenagem-${esc(h.id)}" style="display:block"><div class="row" style="flex-wrap:nowrap">${dtBox(h.data)}<div class="grow"><b style="font:600 19px Lora">${esc(h.nome)}</b><div class="mut">${brl(h.valor)} sugerido por filho</div></div><span class="mut">›</span></div>
   <div class="duo"><div><span class="mut">Contribuições</span><div class="bar"><i style="width:${st.at?st.pg/st.at*100:0}%"></i></div><small>${st.pg} de ${st.at} pagaram · ${brl(st.sum)}</small></div><div><span class="mut">Itens</span><div class="bar"><i style="width:${is.tot?is.ok/is.tot*100:0}%;background:var(--sea)"></i></div><small>${is.tot?`${is.ok} de ${is.tot} garantidos`:'nenhum item cadastrado'}</small></div></div></a>`}).join('')}</div>`:`<div class="empty">Nenhuma homenagem cadastrada em ${y}. Cadastre as homenagens do ano (ex.: Iemanjá, Ogum, Pretos Velhos) com a contribuição sugerida e a lista do que cada uma precisa.</div>`}</div>`;
};
V.homenagem=id=>{
  const h=S.homen.find(x=>x.id===id);if(!h)return hdr('homenagens','Homenagens')+'<div class="wrap"><div class="empty">Homenagem não encontrada. <a href="#homenagens">Voltar</a></div></div>';
  const st=homStats(h),is=itensStats(h),ql=q.toLowerCase();
  const T=[['itens','Itens e quem leva'],['pessoas','Por filho'],['contrib','Contribuições em R$']];
  let body='';
  if(hTab==='itens'){body=`<form id="addHomItem" class="card"><h2>Adicionar item à lista</h2><div class="fg g5"><label>Categoria<select name="cat">${CAT_HOM.map(c=>`<option>${c}</option>`).join('')}</select></label><label class="wide">Item<input name="n" required placeholder="Ex.: Rosas brancas"></label><label>Quantidade<input name="q" type="number" min="1" value="1" required inputmode="numeric"></label><label>Unidade<input name="un" placeholder="un, kg, maço"></label></div><div class="row frow"><button class="btn">Adicionar item</button></div></form>
   <p class="mut" style="margin:14px 4px 10px">Nomes em azul marcaram pelo app; em cinza, foram atribuídos pela administração (use "Atribuir" para quem não usa o app).</p>${itemRows(h,true)}`}
  else if(hTab==='pessoas'){const ps=pessoasHom(h);body=ps.length?`<div class="card" style="padding:4px 16px"><ul class="list">${ps.map(([n,its])=>`<li style="align-items:flex-start"><div class="grow"><b>${esc(n)}</b><div class="mut">${its.map(i=>esc(qtxt(i))).join(' · ')}</div></div><span class="tag blue">${its.length} ${its.length===1?'item':'itens'}</span></li>`).join('')}</ul></div>`:'<div class="empty">Ninguém marcou itens ainda.</div>'}
  else{const list=ativos().filter(f=>!ql||f.nome.toLowerCase().includes(ql)).filter(f=>hChip==='todos'||(hChip==='pagos'?contrib(h.id,f.id):hChip==='prom'?(memOf(f.id)||{}).prom?.[h.id]:!contrib(h.id,f.id)));
   body=`<div class="card"><div class="tools" style="margin-bottom:10px"><input id="q" type="search" placeholder="Buscar filho…" value="${esc(q)}" aria-label="Buscar"><button class="btn ghost" data-act="copiaHom" data-id="${esc(h.id)}">Copiar quem falta pagar</button></div>
   <div class="chips">${[['todos','Todos'],['faltam','Faltam pagar'],['prom','Prometeram'],['pagos','Pagaram']].map(([k,l])=>`<button class="chip ${hChip===k?'on':''}" data-act="hChip" data-v="${k}">${l}</button>`).join('')}</div></div>
   ${list.length?`<div class="card" style="padding:4px 16px"><ul class="list">${list.map(f=>{const c=contrib(h.id,f.id),m=memOf(f.id),p=m&&m.prom&&m.prom[h.id];return `<li><a class="li grow" href="#filho-${esc(f.id)}"><b>${esc(f.nome)}</b>${c?`<div class="mut">Pago em ${esc(fmtD(c.data))}</div>`:''}${p?`<div class="mut" style="color:var(--green2)">Vai contribuir ${brl(p.v)}${p.obs?' — '+esc(p.obs):''}</div>`:''}</a><button class="btn sm pay ${c?'on':'ghost'}" data-act="contrib" data-h="${esc(h.id)}" data-id="${esc(f.id)}">${c?'✓ '+brl(c.valor):'Marcar pago'}</button></li>`}).join('')}</ul></div>`:'<div class="empty">Ninguém nesse filtro.</div>'}`}
  return hdr('homenagens',h.nome,`<button class="btn light" data-act="editHom" data-id="${esc(h.id)}">Editar</button>`)+`<div class="wrap"><a class="btn ghost sm" href="#homenagens" style="border-radius:99px;color:var(--sea2);margin-bottom:12px">‹ Todas as homenagens</a>
  <div class="kpis"><div class="kpi dark"><b>${is.ok} de ${is.tot}</b><span>itens garantidos · ${esc(fmtD(h.data))}</span></div><div class="kpi" style="--c:var(--green)"><b>${brl(st.sum)}</b><span>arrecadado (${st.pg} de ${st.at} pagaram)</span></div><div class="kpi" style="--c:var(--sea)"><b>${brl(st.promSum)}</b><span>prometido pelo app (${st.prom})</span></div><div class="kpi" style="--c:#7b4bc4"><b>${brl(st.aberto)}</b><span>em aberto · sugerido ${brl(h.valor)}</span></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><div class="chips">${T.map(([k,l])=>`<button class="chip ${hTab===k?'on':''}" data-act="hTab" data-v="${k}">${l}</button>`).join('')}</div><button class="btn ghost sm" data-act="copiaLeva" data-id="${esc(h.id)}">Copiar quem leva o quê</button></div>${h.obs?`<p class="mut" style="margin:12px 0 0;white-space:pre-wrap">${esc(h.obs)}</p>`:''}</div>
  <div style="margin-top:14px">${body}</div>${fotosStrip('homenagem',h.id)}</div>`;
};

V.lanches=()=>{
  const ls=S.lanches.filter(l=>(l.data||'').startsWith(ym)).sort((a,b)=>(b.data||'').localeCompare(a.data||''));
  const v=ls.reduce((s,l)=>s+(+l.venda||0),0),c=ls.reduce((s,l)=>s+(+l.custo||0),0);
  const ano=S.lanches.filter(l=>(l.data||'').slice(0,4)===ym.slice(0,4)).reduce((s,l)=>s+(+l.venda||0)-(+l.custo||0),0);
  return hdr('lanches','Lanches',monthNav()+`<button class="btn light" data-act="novoLanche">+ Venda</button>`)+`<div class="wrap">
  <div class="kpis"><div class="kpi dark"><b>${brl(v-c)}</b><span>lucro para a casa no mês</span></div><div class="kpi" style="--c:var(--ok)"><b class="in">${brl(v)}</b><span>vendido</span></div><div class="kpi" style="--c:var(--bad)"><b class="out">${brl(c)}</b><span>gasto com ingredientes</span></div><div class="kpi"><b>${brl(ano)}</b><span>lucro em ${ym.slice(0,4)}</span></div></div>
  ${ls.length?`<div class="card" style="padding:4px 16px"><ul class="list">${ls.map(l=>`<li>${dtBox(l.data)}<div class="grow"><b>${esc(l.desc)}</b><div class="mut">Vendeu ${brl(l.venda)} · gastou ${brl(l.custo)}${l.resp?' · '+esc(l.resp):''}</div></div><b class="money ${(+l.venda||0)-(+l.custo||0)<0?'out':'in'}">${brl((+l.venda||0)-(+l.custo||0))}</b><button class="ib" data-act="editLanche" data-id="${esc(l.id)}" aria-label="Editar">✎</button></li>`).join('')}</ul></div>`:'<div class="empty">Nenhuma venda de lanches neste mês. Registre o total vendido e o que foi gasto com ingredientes em cada gira.</div>'}</div>`;
};

V.financeiro=()=>{
  const r=mesResumo(ym),ma=mensAtrasoTotal(),ha=homAbertoTotal();
  const ls=S.lanc.filter(l=>(l.data||'').startsWith(ym)).sort((a,b)=>(b.data||'').localeCompare(a.data||''));
  const cats={};ls.filter(l=>l.tipo==='Saída').forEach(l=>cats[l.cat]=(cats[l.cat]||0)+(+l.valor||0));if(r.lanC)cats['Ingredientes dos lanches']=r.lanC;
  const ce=Object.entries(cats).sort((a,b)=>b[1]-a[1]),mx=ce.length?ce[0][1]:1;
  const row=(l,v,href)=>`<li><a class="li grow" ${href?`href="#${href}"`:''}>${l}</a><b class="money">${brl(v)}</b></li>`;
  return hdr('financeiro','Financeiro',monthNav())+`<div class="wrap">
  <div class="card"><h2>Resumo de ${esc(ymLabel(ym).split(' ')[0])}</h2><div class="kpis" style="margin:0"><div class="kpi dark"><b>${brl(r.entrou)}</b><span>entrou no mês</span></div><div class="kpi"><b>${brl(ma.t+ha)}</b><span>a receber (atrasos + homenagens)</span></div><div class="kpi" style="--c:var(--bad)"><b class="out">${brl(r.sai)}</b><span>saiu no mês</span></div><div class="kpi" style="--c:var(--green)"><b class="${r.saldo<0?'out':''}">${brl(r.saldo)}</b><span>saldo do mês</span></div></div></div>
  <div class="split" style="margin-top:14px">
   <section class="card"><h2>De onde veio</h2><ul class="list">${row('Mensalidades',r.men,'mensalidades')}${row('Homenagens',r.hom,'homenagens')}${row('Lanches (vendido)',r.lan,'lanches')}${row('Jogos / consultas',r.cli)}${row('Doações e outras entradas',r.out)}</ul></section>
   <section class="card"><h2>A receber</h2><ul class="list">${row(`Mensalidades atrasadas <span class="mut">(${ma.n} filhos)</span>`,ma.t,'mensalidades')}${row(`Homenagens em aberto`,ha,'homenagens')}</ul></section>
   <section class="card"><h2>Para onde foi</h2>${ce.length?ce.map(([c,v])=>`<div style="margin:8px 0"><div class="row" style="justify-content:space-between"><span>${esc(c)}</span><b class="money">${brl(v)}</b></div><div class="bar" style="margin-top:4px"><i style="width:${v/mx*100}%;background:var(--sea)"></i></div></div>`).join(''):'<p class="mut">Nenhuma saída no mês.</p>'}</section>
  </div>
  <h2 class="sec">Outras entradas e saídas</h2>
  <div class="tools"><button class="btn" data-act="novoLanc" data-t="Entrada">+ Entrada</button><button class="btn blue" data-act="novoLanc" data-t="Saída">+ Saída</button></div>
  ${ls.length?`<div class="card" style="padding:4px 16px"><ul class="list">${ls.map(l=>`<li>${dtBox(l.data)}<div class="grow"><b>${esc(l.desc)}</b><div class="mut">${esc(l.cat||'')}${l.obs?' · '+esc(l.obs):''}</div></div><b class="money ${l.tipo==='Saída'?'out':'in'}">${l.tipo==='Saída'?'−':'+'} ${brl(l.valor)}</b><button class="ib" data-act="editLanc" data-id="${esc(l.id)}" aria-label="Editar">✎</button></li>`).join('')}</ul></div>`:'<div class="empty">Sem lançamentos avulsos neste mês. Mensalidades, homenagens e lanches entram no resumo automaticamente.</div>'}</div>`;
};

V.estoque=()=>{
  const ql=q.toLowerCase(),list=S.estoque.filter(i=>!ql||[i.item,i.cat].join(' ').toLowerCase().includes(ql)).sort((a,b)=>(a.cat||'').localeCompare(b.cat||'')||(a.item||'').localeCompare(b.item||''));
  return hdr('estoque','Estoque',`<button class="btn light" data-act="novoItem">+ Item</button>`)+`<div class="wrap">
  <div class="tools"><input id="q" type="search" placeholder="Buscar item ou categoria" value="${esc(q)}" aria-label="Buscar"><button class="btn ghost" data-act="copiaCompras">Copiar lista de compras</button></div>
  ${list.length?`<div class="card" style="padding:4px 16px"><ul class="list">${list.map(i=>{const lo=(+i.qtd||0)<=(+i.min||0);return `<li><div class="grow"><b>${esc(i.item)}</b> ${lo?'<span class="tag bad">repor</span>':''}<div class="mut">${esc(i.cat||'')} · mínimo ${esc(i.min)} ${esc(i.un||'')}</div></div><button class="ib" data-act="qtd" data-k="-1" data-id="${esc(i.id)}" aria-label="Diminuir">−</button><b class="money" style="min-width:56px;text-align:center">${esc(i.qtd)} <small class="mut">${esc(i.un||'')}</small></b><button class="ib" data-act="qtd" data-k="1" data-id="${esc(i.id)}" aria-label="Aumentar">+</button><button class="ib" data-act="editItem" data-id="${esc(i.id)}" aria-label="Editar">✎</button></li>`}).join('')}</ul></div>`:`<div class="empty">${S.estoque.length?'Nada encontrado.':'Nenhum item. Registre velas, ervas, guias, bebidas e o que mais a casa usa.'}</div>`}</div>`;
};

const primeirosPassos=()=>`<header class="hdr hero">${heroArt}<div class="mono">${esc(iniciais(S.config.nome).toUpperCase())}</div><small style="margin-top:14px">${esc(S.config.nome)}</small><h1>${saud()}!</h1><p>Vamos preparar a casa</p></header><div class="wrap"><div class="card over"><h2>Primeiros passos</h2><ol style="margin:0 0 16px;padding-left:22px;line-height:1.8"><li>Cadastre os filhos: importe a planilha ou adicione um por um.</li><li>Confira os dados da casa em <a href="#ajustes">Ajustes</a>.</li><li>Marque as próximas giras no <a href="#calendario">Calendário</a>.</li><li>Envie o link de cada filho em <a href="#acesso">Acesso dos filhos</a>.</li></ol><div class="row"><button class="btn" data-act="importar">Importar planilha (CSV)</button><button class="btn ghost" data-act="novoFilho">+ Cadastrar um filho</button></div></div></div>`;
const codBonito=c=>c.slice(0,4)+'-'+c.slice(4);
const linkDe=a=>location.origin+location.pathname+'?c='+a.codigo;
const convite=a=>`Axé, ${nomeF(a.filho).split(' ')[0]}! Este é o seu acesso ao app do ${S.config.nome}.\n\nToque no link para abrir:\n${linkDe(a)}\n\nEsse link é só seu, por favor não repasse. Se o app pedir um código, digite: ${codBonito(a.codigo)}`;
V.acesso=()=>{
  const todos=S.filhos.filter(f=>f.status!=='Desligado').sort(byName),sem=todos.filter(f=>!accDe(f.id)),ql=q.toLowerCase();
  const fl={todos:()=>true,faltam:f=>!uidOf(f.id),entraram:f=>uidOf(f.id)};
  const list=todos.filter(f=>!ql||f.nome.toLowerCase().includes(ql)).filter(fl[chip]||fl.todos);
  const opts=`<option value="">Escolha sua ficha…</option>`+todos.map(f=>`<option value="${esc(f.id)}">${esc(f.nome)}</option>`).join('');
  return hdr('acesso','Acesso dos filhos')+`<div class="wrap">
  <div class="card"><h2>Como os filhos entram</h2><p style="margin-top:0">Cada filho tem um link só dele, sem e-mail nem senha. Toque em <b>WhatsApp</b> para enviar: a pessoa toca no link e já está dentro.</p>
  <p class="mut" style="margin-bottom:0">Quem tiver o link entra como aquela pessoa. Se alguém perder o celular ou repassar o link, use <b>Trocar link</b>: o antigo para de funcionar na hora.</p>
  ${sem.length?`<div class="row" style="margin-top:14px"><button class="btn" data-act="criarLinks">Criar ${sem.length===1?'o link que falta':'os '+sem.length+' links que faltam'}</button></div>`:''}</div>
  <div class="card"><div class="tools" style="margin-bottom:10px"><input id="q" type="search" placeholder="Buscar filho…" value="${esc(q)}" aria-label="Buscar"></div>
  <div class="chips">${[['todos','Todos'],['faltam','Ainda não entraram'],['entraram','Já entraram']].map(([k,l])=>`<button class="chip ${chip===k?'on':''}" data-act="chip" data-v="${k}">${l}</button>`).join('')}</div>
  <p class="mut" style="margin:10px 0 0">${todos.filter(f=>uidOf(f.id)).length} de ${todos.length} já entraram no app</p></div>
  ${list.length?`<div class="card" style="padding:4px 16px"><ul class="list">${list.map(f=>{const a=accDe(f.id),id=esc(f.id);return `<li style="flex-wrap:wrap"><div class="grow" style="min-width:170px"><b>${esc(f.nome)}</b><div class="mut">${a?(a.entrou?`<span class="in">✓ já entrou</span> · `:'ainda não entrou · ')+esc(codBonito(a.codigo)):'sem link'}</div></div>${a?`<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${esc(waTel(f.tel))}?text=${encodeURIComponent(convite(a))}">WhatsApp</a><button class="btn sm ghost" data-act="copiaConvite" data-id="${id}">Copiar</button><button class="btn sm ghost" data-act="trocarLink" data-id="${id}">Trocar link</button><button class="btn sm danger" data-act="tirarAcesso" data-id="${id}">Tirar</button>`:`<button class="btn sm" data-act="criarLink" data-id="${id}">Criar link</button>`}</li>`}).join('')}</ul></div>`:'<div class="empty" style="margin-top:14px">Ninguém nesse filtro.</div>'}
  <section class="card"><h2>Sua própria ficha</h2>${me.id?`<p style="margin-top:0">Sua conta está ligada à ficha de <b>${esc(nomeF(me.id)||me.nome)}</b>.</p><div class="row"><button class="btn blue" data-act="preview">Ver o app como filho</button><button class="btn ghost" data-act="desligarMe">Desligar da ficha</button></div>`:`<p class="mut" style="margin-top:0">Se você também é filho(a) da casa, ligue sua conta à sua ficha para marcar presença e contribuições, e para ver o app do jeito que os filhos veem.</p><div class="row"><select class="inp grow" id="selfPick" aria-label="Sua ficha">${opts}</select><button class="btn" data-act="ligarMe">Ligar à minha conta</button></div>`}</section></div>`;
};

V.ajustes=()=>hdr('ajustes','Ajustes da casa')+`<div class="wrap"><form id="cfg" class="card" style="max-width:720px"><h2>Dados da casa</h2><div class="fg">
  <label class="full">Nome do terreiro<input name="nome" value="${esc(S.config.nome)}"></label>
  <label class="full">Dirigente (aparece na saudação do início)<input name="sacerdote" value="${esc(S.config.sacerdote)}" placeholder="Ex.: Pai João de Ogum"></label>
  <label>Mensalidade padrão (R$)<input name="valor" type="number" step="any" value="${esc(S.config.valor)}"></label>
  <label>Dia de vencimento<input name="venc" type="number" min="1" max="28" value="${esc(S.config.venc)}"></label>
  <label>Cobrar mensalidades a partir de<input name="inicio" type="month" value="${esc(inicio())}"></label>
  <label>Considerar "sumido" após (dias)<input name="dias" type="number" min="7" value="${esc(S.config.dias||30)}"></label>
  </div><h2 style="margin-top:22px">Tipos de evento do calendário</h2><div id="tiposBox">${tipos().map(t=>`<div class="row tipo" style="margin-bottom:8px"><input class="inp grow" name="tn" value="${esc(t.n)}" aria-label="Nome do tipo"><input type="color" name="tc" value="${esc(t.c)}" aria-label="Cor" style="width:52px;height:44px;border:1px solid var(--line);border-radius:10px;padding:3px;background:var(--card)"><button type="button" class="ib" data-act="rmTipo" aria-label="Remover tipo">✕</button></div>`).join('')}</div>
  <button type="button" class="btn ghost sm" data-act="addTipo">+ Tipo de evento</button>
  <div class="row frow"><button class="btn">Salvar ajustes</button></div></form>
  <div class="card" style="max-width:720px"><h2>Dados e conta</h2><div class="row"><button class="btn ghost" data-act="importar">Importar filhos (CSV)</button><button class="btn ghost" data-act="backup">Baixar cópia dos dados</button><button class="btn danger" data-act="sair">Sair deste aparelho</button></div>
  <p class="mut" style="margin-bottom:0">Baixe uma cópia de vez em quando e guarde num lugar seguro: ela tem dados pessoais. As fotos não vão nessa cópia.</p></div></div>`;

/* =================== TELAS DO FILHO =================== */
const FV={};
const myFilhoNome=()=>{const a=myAcc();return a?(a.nome||nomeF(a.filho)||''):''};
const minhasListas=()=>{const a=myAcc();return S.listas.filter(l=>!l.filho||(a&&l.filho===a.filho)).sort((x,y)=>(y.data||'').localeCompare(x.data||''))};
const evBtns=e=>{const m=myMem()||{},vou=m.vou&&m.vou[e.id],pres=m.pres&&m.pres[e.data],d=dias(e.data);
  let b='';
  if(d<=0)b+=`<button class="btn sm ${vou?'toggled':'ghost'}" data-act="vou" data-id="${esc(e.id)}" aria-pressed="${!!vou}">${vou?'✓ Eu vou':'Eu vou'}</button>`;
  if(d>=0&&d<=3)b+=`<button class="btn sm ${pres?'toggled':'blue'}" data-act="marcarPres" data-id="${esc(e.id)}" aria-pressed="${!!pres}">${pres?'✓ Presença marcada':'Marcar presença'}</button>`;
  return b?`<div class="mine">${b}</div>`:''};
const dataLonga=s=>{const d=parse(s),t=d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});return t.charAt(0).toUpperCase()+t.slice(1)};
const quando=s=>{const k=-dias(s);return k===0?'Hoje':k===1?'Amanhã':k===-1?'Ontem':k>0?'Daqui a '+k+' dias':'Há '+(-k)+' dias'};
const cartaoEv=e=>`<div class="card enc"><span class="tag blue">${esc(quando(e.data))}</span><b class="tit">${esc(e.titulo)}</b><div>${esc(dataLonga(e.data))}${e.hora?' às <b>'+esc(e.hora)+'</b>':''}</div>${e.obs?`<p class="mut" style="margin:8px 0 0;white-space:pre-wrap">${esc(e.obs)}</p>`:''}${evBtns(e)}</div>`;
FV.inicio=()=>{
  const nome=myFilhoNome(),m=myMem()||{},prox=proxEv(),pe=prox.slice(0,1),resto=prox.slice(1,4);
  const passados=S.eventos.filter(e=>{const d=dias(e.data);return d>0&&d<=3&&!(m.pres&&m.pres[e.data])}).sort((a,b)=>b.data.localeCompare(a.data));
  const hs=S.homen.filter(h=>(h.data||'')>=today()).sort((a,b)=>a.data.localeCompare(b.data)).slice(0,2);
  const at=(k,t,s)=>`<a class="tile" href="#${k}">${svg(k)}<b>${t}</b><span class="mut">${s}</span></a>`;
  return `<header class="hdr hero">${heroArt}<div class="mono">${esc(iniciais(S.config.nome).toUpperCase())}</div><small style="margin-top:14px">${esc(S.config.nome)}</small><h1>${saud()},<i>${esc(nome.split(' ')[0]||'filho(a)')}</i></h1><p>${esc(hoje())}</p></header>
  <div class="wrap"><div class="over"><h2 class="sr">Próximo encontro</h2>${pe.length?pe.map(cartaoEv).join(''):'<div class="card enc"><b class="tit">Nenhum encontro marcado</b><div class="mut">Quando a casa marcar a próxima gira, ela aparece aqui.</div></div>'}</div>
  ${cartaoInstalar()}
  ${passados.length?`<h2 class="sec">Você esteve aqui?</h2>${passados.map(cartaoEv).join('')}`:''}
  ${hs.length?`<h2 class="sec">Próximas homenagens</h2>${hs.map(h=>{const pr=(m.prom||{})[h.id],mi=hItens(h).filter(it=>myQ(h,it)>0);return `<a class="card li enc" href="#homenagem-${esc(h.id)}"><b class="tit">${esc(h.nome)}</b><div>${esc(dataLonga(h.data))}</div><div class="row" style="gap:6px;margin-top:10px">${pr?`<span class="tag ok">Você dá ${brl(pr.v)}</span>`:'<span class="tag warn">Contribuição a combinar</span>'}${mi.length?`<span class="tag ok">Você leva ${mi.map(it=>esc(it.n)).join(', ')}</span>`:'<span class="tag warn">Escolha o que levar</span>'}</div><span class="btn ghost" style="margin-top:12px;width:100%">Ver e responder</span></a>`}).join('')}`:''}
  ${resto.length?`<h2 class="sec">Depois disso</h2>${resto.map(cartaoEv).join('')}`:''}
  <h2 class="sec">Mais</h2><div class="tiles">${at('listas','Listas',minhasListas().length+' para você')}${at('galeria','Fotos','Ver e enviar')}</div>
  <div class="row" style="margin-top:22px;justify-content:center"><button class="btn ghost" data-act="letra">Mudar tamanho da letra</button><button class="btn ghost" data-act="sair">Não é você? Sair</button></div></div>`;
};
FV.calendario=()=>{
  const dayEv=S.eventos.filter(e=>e.data===calDay).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
  return hdr('calendario','Agenda')+`<div class="wrap"><div class="split" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">${calGrid()}
  <div><h2 class="sec" style="margin-top:4px">Eventos em ${esc(fmtD(calDay))}</h2>
  ${dayEv.length?dayEv.map(e=>`<div class="card"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="dot" style="background:${esc(corTipo(e.tipo))};margin-top:8px"></span><div class="grow"><b style="font-size:17px">${esc(e.titulo)}</b><div class="mut">${esc(e.tipo||'')}${e.hora?' · '+esc(e.hora):''}${e.resp?' · '+esc(e.resp):''}</div>${e.obs?`<p style="margin:6px 0 0;white-space:pre-wrap">${esc(e.obs)}</p>`:''}</div></div>${evBtns(e)}${evFotos(e)}</div>`).join(''):'<p class="mut">Nenhum evento neste dia.</p>'}
  <p class="mut" style="margin-top:14px">"Eu vou" avisa a casa que você pretende ir. A presença pode ser marcada no dia do evento e até 3 dias depois.</p></div></div></div>`;
};
FV.homenagens=()=>{
  const m=myMem()||{},y=today().slice(0,4),hs=S.homen.filter(h=>(h.data||'').slice(0,4)>=y).sort((a,b)=>(a.data||'').localeCompare(b.data||''));
  return hdr('homenagens','Homenagens')+`<div class="wrap"><p class="mut" style="margin:0 4px 14px">Toque numa homenagem para dizer quanto vai contribuir e o que vai levar.</p>
  ${hs.length?`<div class="split">${hs.map(h=>{const p=m.prom&&m.prom[h.id],mine=hItens(h).filter(it=>myQ(h,it)>0),is=itensStats(h),past=(h.data||'')<today();return `<a class="card li" href="#homenagem-${esc(h.id)}" style="display:block"><div class="row" style="flex-wrap:nowrap">${dtBox(h.data)}<div class="grow"><b style="font:600 19px Lora">${esc(h.nome)}</b><div class="mut">Sugerido ${brl(h.valor)}${past?' · já aconteceu':''}</div></div><span class="mut">›</span></div>
   <div class="row" style="gap:6px;margin-top:12px">${p?`<span class="tag ok">Contribuição: ${brl(p.v)}</span>`:'<span class="tag warn">Contribuição a combinar</span>'}${mine.length?`<span class="tag blue">Você leva ${mine.length} ${mine.length===1?'item':'itens'}</span>`:''}${is.tot?`<span class="tag">${is.tot-is.ok} ${is.tot-is.ok===1?'item falta':'itens faltam'}</span>`:''}</div></a>`}).join('')}</div>`:'<div class="empty">Nenhuma homenagem cadastrada ainda.</div>'}</div>`;
};
FV.homenagem=id=>{
  const h=S.homen.find(x=>x.id===id);if(!h)return hdr('homenagens','Homenagens')+'<div class="wrap"><div class="empty">Homenagem não encontrada. <a href="#homenagens">Voltar</a></div></div>';
  const m=myMem()||{},p=m.prom&&m.prom[h.id],mine=hItens(h).filter(it=>myQ(h,it)>0);
  return hdr('homenagens',h.nome)+`<div class="wrap"><a class="btn ghost sm" href="#homenagens" style="border-radius:99px;color:var(--sea2);margin-bottom:12px">‹ Todas as homenagens</a>
  <div class="card"><h2>Sua parte <span class="mut" style="font:500 14px Inter">${esc(fmtD(h.data))}</span></h2>
   <ul class="list"><li><span class="grow">Contribuição</span>${p?`<b class="in">${brl(p.v)}</b>`:'<span class="tag warn">a combinar</span>'}</li><li style="align-items:flex-start"><span class="grow">Você leva</span><span style="text-align:right">${mine.length?mine.map(it=>esc(qtxt({n:it.n,un:it.un,q:myQ(h,it)}))).join('<br>'):'<span class="mut">nenhum item ainda</span>'}</span></li></ul>${h.obs?`<p class="mut" style="white-space:pre-wrap;margin-bottom:0">${esc(h.obs)}</p>`:''}</div>
  <form class="card prom" data-h="${esc(h.id)}"><h2>Contribuição em dinheiro</h2><p class="mut" style="margin-top:-6px">Sugerido pela casa: ${brl(h.valor)}. A administração confirma quando receber.</p><div class="fg"><label>Vou contribuir com (R$)<input name="v" type="number" step="any" inputmode="decimal" min="0" value="${esc(p?p.v:h.valor)}" required></label><label>Observação (opcional)<input name="obs" value="${esc(p?p.obs||'':'')}" placeholder="Ex.: pago em 2 vezes"></label></div>
   <div class="row frow" style="margin-top:12px">${p?'<button type="button" class="btn ghost sm" data-act="tirarProm" data-h="'+esc(h.id)+'">Desfazer</button>':''}<button class="btn sm">${p?'Atualizar':'Confirmar contribuição'}</button></div></form>
  <h2 class="sec">O que levar</h2><p class="mut" style="margin:-4px 4px 12px">Use + e − para dizer quantos você leva. Todos veem o que já está garantido e o que ainda falta.</p>
  ${itemRows(h,false)}
  <div class="row" style="margin-top:14px"><button class="btn ghost" data-act="copiaLeva" data-id="${esc(h.id)}">Copiar quem leva o quê</button></div>${fotosStrip('homenagem',h.id)}</div>`;
};

FV.listas=()=>{
  const ls=minhasListas();
  return hdr('listas','Listas')+`<div class="wrap"><p class="mut" style="margin:0 4px 14px">Marque os itens que você vai levar ou que já tem separados.</p>
  ${ls.length?`<div class="split">${ls.map(l=>{const t=(l.blocos||[]).flatMap(b=>b.itens||[]);const m=myMem()||{};const mine=(l.blocos||[]).reduce((s,b,bi)=>s+(b.itens||[]).filter((it,ii)=>m.itens&&m.itens[itemKey(l,bi,ii,it)]).length,0);return `<a class="card li" href="#lista-${esc(l.id)}" style="display:block;margin:0"><b style="font:600 19px Lora">${esc(l.titulo)}</b><div class="mut">${l.filho?'Sua lista':'Casa toda'}${l.data?' · '+esc(fmtD(l.data)):''}</div><p class="mut" style="margin:8px 0 0">${t.length} itens · você marcou ${mine}</p></a>`}).join('')}</div>`:'<div class="empty">Nenhuma lista para você no momento.</div>'}</div>`;
};
FV.lista=id=>{
  const l=minhasListas().find(x=>x.id===id);if(!l)return hdr('listas','Listas')+'<div class="wrap"><div class="empty">Lista não encontrada. <a href="#listas">Voltar</a></div></div>';
  const m=myMem()||{};
  return hdr('listas','Listas')+`<div class="wrap"><a class="btn ghost sm" href="#listas" style="border-radius:99px;color:var(--sea2);margin-bottom:12px">‹ Todas as listas</a>
  <div class="card"><h2 style="font-size:25px;color:var(--sea2)">${esc(l.titulo)}</h2><p style="margin:-4px 0 12px">${l.filho?'Sua lista':'Lista da casa toda'}${l.data?` · <b>Data:</b> ${esc(fmtD(l.data))}`:''}</p><button class="btn ghost" data-act="txtLista" data-id="${esc(l.id)}">Copiar lista</button></div>
  <div style="margin-top:14px">${(l.blocos||[]).map((b,bi)=>`<div class="blk"><h3>${esc(b.nome)}</h3>${(b.itens||[]).map((it,ii)=>{const k=itemKey(l,bi,ii,it),mine=m.itens&&m.itens[k];return `<label class="it ${mine?'done':''}" style="cursor:pointer"><input type="checkbox" ${mine?'checked':''} data-act="claim" data-k="${esc(k)}" aria-label="Eu levo: ${esc(it.n)}"><span class="n grow">${esc(it.n)}</span><span class="q">${esc(it.q||'')}</span>${it.ok?'<span class="tag ok">casa já separou</span>':''}</label>`}).join('')||'<p class="mut">Sem itens ainda.</p>'}</div>`).join('')||'<div class="empty">Esta lista ainda está vazia.</div>'}</div>${fotosStrip('obrigacao',l.id)}</div>`;
};

/* ---------- fotos ---------- */
let gChip='todas';
/* os arquivos são privados: cada endereço é pedido ao banco e vale por algumas horas */
const URLS={};let faltam=new Set();
const urlDe=c=>{if(!c)return '';if(!URLS[c]){if(!faltam.size)setTimeout(buscaUrls,0);faltam.add(c)}return URLS[c]||''};
async function buscaUrls(){const cs=[...faltam];faltam=new Set();try{const r=await bd.enderecos(cs);if(Object.keys(r).length){Object.assign(URLS,r);renderRemoto()}}catch(e){console.warn(e)}}
const ALB={homenagem:'Homenagens',obrigacao:'Obrigações',evento:'Giras e batuques',geral:'Geral'};
const allFotos=()=>S.fotos.flatMap(d=>(d.itens||[]).map(f=>Object.assign({dono:d.id,quem:d.nome||'Alguém'},f))).sort((a,b)=>(b.em||'').localeCompare(a.em||''));

const ocasiao=f=>{if(f.album==='homenagem'){const h=S.homen.find(x=>x.id===f.ref);return h?{t:h.nome,d:h.data}:{t:'Homenagem',d:''}}
  if(f.album==='evento'){const e=S.eventos.find(x=>x.id===f.ref);return e?{t:e.titulo,d:e.data,tipo:e.tipo}:{t:'Evento',d:''}}
  if(f.album==='obrigacao'){const l=S.listas.find(x=>x.id===f.ref);return l?{t:l.titulo,d:l.data}:{t:'Obrigação',d:''}}
  return{t:f.legenda?'Geral':'Geral',d:''}};
const catOf=f=>{if(f.album==='evento'){const o=ocasiao(f);return o.tipo==='Obrigação'?'obrigacao':'evento'}return f.album||'geral'};
const fotosDe=(album,ref)=>allFotos().filter(f=>f.album===album&&f.ref===ref);
const podeApagar=f=>me.admin||f.dono===me.id;
const meuNomeFoto=()=>{const a=myAcc();return a?(a.nome||nomeF(a.filho)||'Filho'):(me.admin?'Administração':'Filho')};
const thumb=(f,i)=>`<button class="ph" data-act="verFoto" data-i="${esc(i)}" aria-label="${esc(f.legenda||'Abrir foto')}">${f.tipo==='video'?'<span class="play">▶</span>':urlDe(f.mini)?`<img src="${esc(urlDe(f.mini))}" alt="${esc(f.legenda||'')}" loading="lazy">`:''}</button>`;
let VIEW=[];
const galGrid=list=>{const base=VIEW.length;VIEW=VIEW.concat(list);return `<div class="gal">${list.map((f,i)=>thumb(f,base+i)).join('')}</div>`};
const podeEnviar=()=>me.admin||!!me.id;
const fotosStrip=(album,ref,titulo)=>{const fs=fotosDe(album,ref);if(!fs.length&&!podeEnviar())return '';
  return `<div class="card fstrip"><h2>Fotos e vídeos <span class="mut" style="font:500 14px Inter">${fs.length}</span></h2>${fs.length?galGrid(fs.slice(0,12)):'<p class="mut" style="margin-top:-4px">Nenhuma foto ainda.</p>'}<div class="row" style="margin-top:12px">${podeEnviar()?`<button class="btn sm blue" data-act="enviarFotos" data-album="${album}" data-ref="${esc(ref)}">+ Enviar fotos</button>`:''}${fs.length>12?`<a class="btn sm ghost" href="#galeria">Ver todas (${fs.length})</a>`:''}</div></div>`};
async function reduz(file,max,qual){
  const bmp=await createImageBitmap(file),sc=Math.min(1,max/Math.max(bmp.width,bmp.height));
  const c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close();
  return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('imagem')),'image/jpeg',qual));
}
function enviarDlg(album,ref){
  const opt=(arr,v)=>arr.map(o=>`<option value="${esc(o.v)}"${o.v===v?' selected':''}>${esc(o.l)}</option>`).join('');
  const hs=S.homen.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||'')).map(h=>({v:h.id,l:h.nome+' · '+fmtD(h.data)}));
  const evs=S.eventos.filter(e=>(e.data||'')<=today()).sort((a,b)=>(b.data||'').localeCompare(a.data||'')).slice(0,60).map(e=>({v:e.id,l:(e.tipo?e.tipo+': ':'')+e.titulo+' · '+fmtD(e.data)}));
  const ls=(me.admin?S.listas:minhasListas()).slice().map(l=>({v:l.id,l:l.titulo+(l.data?' · '+fmtD(l.data):'')}));
  $('#dlg').innerHTML=`<h2>Enviar fotos e vídeos</h2><form id="fup"><div class="fg">
   <label>Onde guardar<select name="album">${opt([{v:'geral',l:'Galeria geral'},{v:'homenagem',l:'Uma homenagem'},{v:'evento',l:'Gira, batuque ou evento do calendário'},{v:'obrigacao',l:'Uma lista de obrigação'}],album||'geral')}</select></label>
   <label class="oc" data-a="homenagem">Homenagem<select name="r_homenagem">${hs.length?opt(hs,ref):'<option value="">Nenhuma cadastrada</option>'}</select></label>
   <label class="oc" data-a="evento">Evento<select name="r_evento">${evs.length?opt(evs,ref):'<option value="">Nenhum evento até hoje</option>'}</select></label>
   <label class="oc" data-a="obrigacao">Lista de obrigação<select name="r_obrigacao">${ls.length?opt(ls,ref):'<option value="">Nenhuma lista</option>'}</select></label>
   <label class="full">Legenda (opcional)<input name="legenda" placeholder="Ex.: Entrega das flores no mar"></label>
   <label class="full">Arquivos<input name="arq" type="file" accept="image/*,video/*" multiple required></label></div>
   <p class="mut" style="margin:10px 0 0">Fotos grandes são reduzidas para economizar espaço. Vídeos até 32 MB cada.</p><p id="upst" class="mut" role="status"></p>
   <div class="row"><button type="button" class="btn ghost" id="upc">Cancelar</button><button class="btn" id="upb">Enviar</button></div></form>`;
  $('#ov').classList.add('open');
  const sync=()=>{const a=$('#fup [name=album]').value;document.querySelectorAll('#fup .oc').forEach(l=>l.style.display=l.dataset.a===a?'':'none')};sync();
  $('#fup [name=album]').addEventListener('change',sync);$('#upc').onclick=closeForm;
  $('#fup').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.target),a=String(fd.get('album')),r=a==='geral'?'':String(fd.get('r_'+a)||'');
    if(a!=='geral'&&!r)return toast('Escolha onde guardar');
    const files=[...e.target.arq.files];if(!files.length)return;const b=$('#upb');b.disabled=true;
    const novos=[];let erro='';
    for(let i=0;i<files.length;i++){const f=files[i];$('#upst').textContent=`Enviando ${i+1} de ${files.length}…`;
      const video=f.type.startsWith('video/');
      if(video&&f.size>32*1024*1024){erro=`${f.name} passou de 32 MB e não foi enviado.`;continue}
      if(!video&&!f.type.startsWith('image/')){erro=`${f.name} não é foto nem vídeo.`;continue}
      try{const id=uid(),base=(me.id||'casa')+'/'+id,o={id,tipo:video?'video':'image',album:a,ref:r,legenda:String(fd.get('legenda')||'').trim(),em:new Date().toISOString()};
        if(video){o.arq=base+'.'+((f.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'')||'mp4');await bd.enviarArquivo(o.arq,f)}
        else{const g=await reduz(f,1600,.82),p=await reduz(f,360,.75);o.arq=base+'.jpg';o.mini=base+'_p.jpg';await bd.enviarArquivo(o.arq,g);await bd.enviarArquivo(o.mini,p)}
        novos.push(o);
      }catch(err){console.warn(err);erro=`Não foi possível enviar ${f.name}.`}}
    if(novos.length&&!await saveFotos(cur=>cur.concat(novos))){bd.apagarArquivos(novos.flatMap(arqs)).catch(()=>{});b.disabled=false;return}
    closeForm();toast(novos.length?`${novos.length} ${novos.length===1?'arquivo enviado':'arquivos enviados'}${erro?' · '+erro:''}`:(erro||'Nada foi enviado'));
  });
}
const arqs=f=>[f.arq,f.mini].filter(Boolean);
async function saveFotos(fn,owner){
  owner=owner||me.id||'casa';
  const d=S.fotos.find(x=>x.id===owner)||{};
  return saveJa('fotos',owner,{nome:owner===(me.id||'casa')?meuNomeFoto():(d.nome||''),itens:fn((d.itens||[]).slice())});
}
let VER=[];
async function verFoto(i,el){
  if(!el.closest('#dlg'))VER=VIEW.slice();
  const f=VER[+i];if(!f)return;const o=ocasiao(f);let src='';
  try{src=URLS[f.arq]||(Object.assign(URLS,await bd.enderecos([f.arq])),URLS[f.arq])}catch(e){}
  if(!src)return toast('Não foi possível abrir. Confira a internet.');
  $('#dlg').innerHTML=`<div class="viewer">${f.tipo==='video'?`<video src="${esc(src)}" controls playsinline autoplay></video>`:`<img src="${esc(src)}" alt="${esc(f.legenda||'')}">`}</div>
   <p style="margin:12px 0 2px"><b>${esc(f.legenda||o.t)}</b></p><p class="mut" style="margin:0">${esc(ALB[catOf(f)])}${f.legenda&&f.album!=='geral'?' · '+esc(o.t):''}${o.d?' · '+esc(fmtD(o.d)):''} · enviada por ${esc(f.quem)} em ${esc(new Date(f.em).toLocaleDateString('pt-BR'))}</p>
   <div class="row">${+i>0?`<button class="btn ghost sm" data-act="verFoto" data-i="${+i-1}">‹ Anterior</button>`:''}${+i<VER.length-1?`<button class="btn ghost sm" data-act="verFoto" data-i="${+i+1}">Próxima ›</button>`:''}<span class="grow"></span>${podeApagar(f)?`<button class="btn danger sm" data-act="apagarFoto" data-i="${esc(i)}">Excluir</button>`:''}<button class="btn sm" data-act="baixarFoto" data-i="${esc(i)}">Baixar</button><button class="btn ghost sm" id="vfc">Fechar</button></div>`;
  $('#dlg').classList.add('wide');$('#ov').classList.add('open');$('#vfc').onclick=closeForm;
}
function baixar(nome,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function baixarFoto(i){
  const f=VER[+i];if(!f)return;
  try{const r=await fetch(URLS[f.arq]);if(!r.ok)throw new Error(r.status);
    const nome=(ocasiao(f).t+' '+(f.em||'').slice(0,10)).replace(/[^\p{L}\p{N} _.-]/gu,'').trim()||'foto';
    baixar(nome+'.'+f.arq.split('.').pop(),await r.blob())}catch(e){toast('Não foi possível baixar')}
}
function apagarFoto(i){
  const f=VER[+i];if(!f)return;
  confirmBox('Excluir esta foto ou vídeo? O arquivo é apagado de vez.',async()=>{
    if(!await saveFotos(cur=>cur.filter(x=>x.id!==f.id),f.dono))return;
    try{await bd.apagarArquivos(arqs(f))}catch(e){console.warn(e)}
    toast('Foto excluída')});
}
const galeriaView=()=>{
  VIEW=[];const C=[['todas','Todas'],['homenagem','Homenagens'],['evento','Giras e batuques'],['obrigacao','Obrigações'],['geral','Geral']];
  const fs=allFotos().filter(f=>gChip==='todas'||catOf(f)===gChip);
  const grupos={};fs.forEach(f=>{const o=ocasiao(f);const k=f.album+'|'+f.ref;(grupos[k]=grupos[k]||{o,cat:catOf(f),itens:[]}).itens.push(f)});
  const gs=Object.values(grupos).sort((a,b)=>((b.o.d||b.itens[0].em||'')).localeCompare(a.o.d||a.itens[0].em||''));
  return hdr('galeria',asFilho()?'Fotos':'Galeria de fotos',podeEnviar()?`<button class="btn light" data-act="enviarFotos">+ Enviar</button>`:'')+`<div class="wrap">
  <div class="card"><div class="chips">${C.map(([k,l])=>`<button class="chip ${gChip===k?'on':''}" data-act="gChip" data-v="${k}">${l}</button>`).join('')}</div>
  <p class="mut" style="margin:10px 0 0">${allFotos().length} ${allFotos().length===1?'arquivo guardado':'arquivos guardados'}. Toque numa foto para ver, baixar ou excluir.</p></div>
  ${gs.length?gs.map(g=>`<section class="card"><h2>${esc(g.cat==='geral'?'Galeria geral':g.o.t)} <span class="mut" style="font:500 14px Inter">${esc(ALB[g.cat])}${g.o.d?' · '+esc(fmtD(g.o.d)):''} · ${g.itens.length}</span></h2>${galGrid(g.itens)}</section>`).join(''):'<div class="empty" style="margin-top:14px">Nenhuma foto ainda. Envie as fotos das homenagens, giras, batuques e obrigações para guardar tudo num lugar só.</div>'}</div>`;
};
V.galeria=FV.galeria=galeriaView;

/* ---------- entrada e instalação ---------- */
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const instalado=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let pedidoInst=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedidoInst=e;if(mode==='db')renderRemoto()});
window.addEventListener('appinstalled',()=>{pedidoInst=null;render()});
const cartaoInstalar=()=>{
  if(instalado()||localStorage.semInstalar||!(pedidoInst||IOS))return '';
  return `<div class="card inst"><b class="tit">Deixe o app na tela do celular</b>${IOS?'<ol><li>Abra esta página no <b>Safari</b> e toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>.</li></ol>':'<p>Assim fica fácil de achar, como qualquer outro aplicativo.</p>'}<div class="row">${pedidoInst?'<button class="btn" data-act="instalar">Instalar agora</button>':''}<button class="btn ghost" data-act="semInstalar">${IOS?'Já fiz':'Agora não'}</button></div></div>`};
const topo=(t,s)=>`<header class="hdr hero">${heroArt}<div class="mono">${esc(iniciais(S.config.nome).toUpperCase())}</div><h1 style="margin-top:14px">${esc(t)}</h1><p>${esc(s)}</p></header>`;
const telaEntrar=()=>topo(S.config.nome,'Seja bem-vindo(a)')+`<div class="wrap"><div class="over porta">${avisoEntrada?`<div class="card aviso" role="alert">${esc(avisoEntrada)}</div>`:''}
  ${bd.demo?`<div class="card"><h2>Demonstração</h2><p>Nomes e valores inventados. Nada do que você fizer aqui fica salvo.</p><div class="row"><button class="btn" data-act="demoFilho">Entrar como filho</button><button class="btn blue" data-act="demoAdmin">Entrar como administração</button></div></div>`
  :telaAdmin?`<form id="fadmin" class="card"><h2>Administração</h2><div class="fg"><label class="full">E-mail<input name="email" type="email" autocomplete="username" required></label><label class="full">Senha<input name="senha" type="password" autocomplete="current-password" required></label></div><div class="row frow"><button type="button" class="btn ghost" data-act="telaFilho">Voltar</button><button class="btn">Entrar</button></div></form>`
  :`<form id="fcod" class="card"><h2>Entrar no app</h2><p style="margin-top:0">Toque no link que a casa mandou no seu WhatsApp, ou digite o código que veio na mensagem.</p><input class="inp cod" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="ABCD-2345" aria-label="Seu código" required><button class="btn" style="width:100%;margin-top:12px">Entrar</button><p class="mut" style="margin-bottom:0">Não tem o código? Peça para a administração da casa.</p></form><button class="btn ghost" data-act="telaAdm" style="margin-top:14px;width:100%">Sou da administração</button>`}</div></div>`;
const telaOffline=()=>topo('Sem conexão','Não consegui falar com a casa')+`<div class="wrap"><div class="card over"><p style="margin-top:0">Confira se a internet do celular está ligada e tente de novo.</p><button class="btn" data-act="tentar" style="width:100%">Tentar de novo</button></div></div>`;
const LETRA=[1.12,1.28,1];
function letra(){const k=+localStorage.letra||0,fil=mode!=='db'||asFilho();$('#main').style.zoom=fil?LETRA[k]:1;$('#ov').style.zoom=fil?LETRA[k]:1}

/* ---------- render ---------- */
/* guarda o que a pessoa está digitando quando a tela se redesenha */
const chaveCampo=c=>(c.form?c.form.id||c.form.className+(c.form.dataset.b||''):c.id)+'|'+(c.name||c.id);
function rascunho(){
  const m=$('#main'),ae=document.activeElement,r={rota:location.hash+mode,v:{},foco:null};
  m.querySelectorAll('form').forEach(f=>{if(!f.dataset.enviado)f.querySelectorAll('input[name],textarea[name],select[name]').forEach(c=>{
    const mudou=c.tagName==='SELECT'?[...c.options].some(o=>o.selected!==o.defaultSelected):c.value!==c.defaultValue;if(mudou)r.v[chaveCampo(c)]=c.value})});
  if(ae&&m.contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)){r.foco=chaveCampo(ae);try{r.pos=ae.selectionStart}catch(e){}}
  return r;
}
function devolve(r){
  if(r.rota!==location.hash+mode)return;
  $('#main').querySelectorAll('input,textarea,select').forEach(c=>{const k=chaveCampo(c);if(c.form&&k in r.v)c.value=r.v[k];
    if(k===r.foco){c.focus({preventScroll:true});if(r.pos!=null)try{c.setSelectionRange(r.pos,r.pos)}catch(e){}}});
}
/* mudança vinda de outro aparelho: não mexe na tela de Ajustes enquanto ela está aberta */
let rem=0;function renderRemoto(){if(rem)return;rem=requestAnimationFrame(()=>{rem=0;if(route().v==='ajustes'&&!asFilho())return;render()})}
function render(){
  const antes=rascunho();
  document.body.className=mode!=='db'?'fora fil':asFilho()?'fil':'';letra();
  if(mode==='entrar'||mode==='offline'){$('#main').innerHTML=mode==='entrar'?telaEntrar():telaOffline();devolve(antes);return}
  const r=route(),cur=r.v,fil=asFilho();
  const nav=fil?FNAV:NAV;
  let g0='';$('#snav').innerHTML=nav.map(([k,l,gr])=>{const head=gr&&gr!==g0?`<span class="grp">${gr}</span>`:'';g0=gr||g0;return head+`<a href="#${k}" class="${k===cur||k===PARENT[cur]?'on':''}">${svg(k)}${l}</a>`}).join('');
  const tabs=fil?['inicio','calendario','homenagens','listas']:TABS;
  $('#tabbar').style.setProperty('--n',tabs.length);
  $('#tabbar').innerHTML=tabs.map(k=>{const lab=fil?FNAV.find(n=>n[0]===k)[1]:k==='mais'?'Mais':NAV.find(n=>n[0]===k)[1];const on=fil?(k===cur||k===PARENT[cur]):k===tabOf(cur);return `<a href="#${k}" class="${on?'on':''}">${svg(k)}<span>${lab}</span></a>`}).join('');
  $('#sbrand').innerHTML=`${esc(S.config.nome)}<small>${fil?'Área do filho':'Administração'}</small>`;
  $('#sync').textContent=mode!=='db'?'Conectando…':bd.demo?'Demonstração: nada é salvo':'Dados salvos e sincronizados';
  if(mode==='loading'){$('#main').innerHTML='<p style="padding:24px" class="mut">Abrindo o caderno da casa…</p>';return}
  VIEW=[];const fn=fil?FV[cur]:V[cur];
  let html=fn?fn(r.id):(fil?FV.inicio():V.inicio());
  if(preview)html=`<div class="banner"><span class="grow">Você está vendo o app como filho.</span><button class="btn sm" data-act="sairPreview">Voltar para a administração</button></div>`+html;
  if(bd.demo)html=`<div class="banner"><span class="grow">Demonstração (nada é salvo)</span><button class="btn sm ghost" data-act="${me.admin?'demoFilho':'demoAdmin'}">Ver como ${me.admin?'filho':'administração'}</button></div>`+html;
  $('#main').innerHTML=html;
  devolve(antes);
}
let lastV='',pendingChip=null;
window.addEventListener('hashchange',()=>{const r=route();if(r.v!==lastV){q='';chip=pendingChip||'todos';pendingChip=null;hChip='todos';hTab='itens';if(r.v==='filho')fTab='dados';if(r.v!=='homenagens'&&r.v!=='filho')fYear=+today().slice(0,4)}lastV=r.v;render();scrollTo(0,0)});

/* ---------- ações ---------- */
const pdate=m=>m===curYM()?today():m+'-'+pad(Math.min(+S.config.venc||10,28));
function pagar(fid,m){const p=pagoEm(fid,m);if(p)return confirmBox(`Desmarcar o pagamento de ${nomeF(fid)} em ${ymLabel(m)} (${brl(p.valor)})?`,()=>del('mensal',p.id),'Desmarcar');const f=filho(fid);save('mensal',{id:m+'_'+fid,ym:m,filho:fid,valor:valorDe(f),data:pdate(m)})}
function toggleContrib(hid,fid){const c=contrib(hid,fid);if(c)return confirmBox(`Desmarcar a contribuição de ${nomeF(fid)} (${brl(c.valor)})?`,()=>del('contrib',c.id),'Desmarcar');const h=S.homen.find(x=>x.id===hid);const m=memOf(fid),p=m&&m.prom&&m.prom[hid];save('contrib',{id:hid+'_'+fid,hom:hid,filho:fid,valor:p?+p.v||0:+h.valor||0,data:today()})}
const saveLista=l=>save('listas',l);
const listaTxt=l=>`${S.config.nome}\nLista de itens para obrigação\nObrigação: ${l.titulo}\n${l.filho?'Filho(a): '+(nomeF(l.filho)||myFilhoNome()):'Casa toda'}${l.data?'\nData: '+fmtD(l.data):''}\n\n`+(l.blocos||[]).map(b=>`*${b.nome}*\n`+(b.itens||[]).map(i=>`${i.ok?'☑':'☐'} ${i.n}${i.q?' — '+i.q:''}`).join('\n')).join('\n\n');
let jsp=null;const loadPdf=()=>jsp||(jsp=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/jspdf.umd.min.js';s.onload=()=>res(window.jspdf.jsPDF);s.onerror=()=>{jsp=null;rej()};document.head.appendChild(s)}));
async function pdfLista(l){
  let J;try{J=await loadPdf()}catch(e){toast('Não foi possível gerar o PDF agora');return}
  const d=new J({unit:'mm',format:'a4'}),W=210,M=18,B=[28,106,163],G=[46,139,87];let y=24;
  const brk=n=>{if(y>n){d.addPage();y=20}};
  d.setFont('times','bold');d.setFontSize(22);d.setTextColor(...B);d.text(S.config.nome||'',M,y);y+=7;
  d.setFont('helvetica','normal');d.setFontSize(11);d.setTextColor(90);d.text('Lista de itens para obrigação',M,y);y+=4;
  d.setDrawColor(...G);d.setLineWidth(0.8);d.line(M,y,W-M,y);y+=10;d.setTextColor(25);
  [['Obrigação',l.titulo],['Filho(a)',l.filho?nomeF(l.filho):'Casa toda'],['Data',fmtD(l.data)]].forEach(([k,v])=>{if(!v)return;d.setFont('helvetica','bold');d.text(k+':',M,y);d.setFont('helvetica','normal');d.text(String(v),M+d.getTextWidth(k+': ')+2,y);y+=6.5});
  y+=5;
  (l.blocos||[]).forEach(b=>{brk(255);d.setFont('times','bold');d.setFontSize(15);d.setTextColor(...B);d.text(String(b.nome),M,y);y+=8;d.setFontSize(11);d.setTextColor(25);
    (b.itens||[]).forEach(it=>{brk(280);d.setDrawColor(140);d.setLineWidth(0.3);d.rect(M,y-3.6,4,4);if(it.ok){d.setFont('helvetica','bold');d.text('x',M+0.9,y-0.3)}
      d.setFont('helvetica','normal');d.text(d.splitTextToSize(String(it.n),130)[0],M+7,y);d.setFont('helvetica','bold');d.text(String(it.q||''),W-M,y,{align:'right'});
      d.setDrawColor(215);d.setLineDashPattern([1,1],0);d.line(M,y+2.6,W-M,y+2.6);d.setLineDashPattern([],0);y+=8.5});y+=6});
  const name=('Lista '+(l.titulo||'obrigacao')+(l.filho?' - '+nomeF(l.filho):'')).replace(/[^\p{L}\p{N} _.-]/gu,'').trim()+'.pdf';
  baixar(name,d.output('blob'));
}
function presencaDlg(ev){
  const at=ativos();
  $('#dlg').innerHTML=`<h2>Presença — ${esc(ev.titulo)}</h2><p class="mut" style="margin-top:-6px">${esc(fmtD(ev.data))} · quem marcou pelo app já vem marcado</p><input id="pq" class="inp" type="search" placeholder="Buscar…" style="width:100%;margin-bottom:8px" aria-label="Buscar filho"><div class="row" style="margin-bottom:6px"><button type="button" class="btn ghost sm" id="pall">Marcar todos</button><button type="button" class="btn ghost sm" id="pnone">Limpar</button><span class="mut grow" id="pcount" style="text-align:right"></span></div><div id="plist" style="max-height:52vh;overflow:auto">${at.map(f=>{const off=S.presenca.some(p=>p.id===ev.data+'_'+f.id),m=memOf(f.id),app=m&&m.pres&&m.pres[ev.data];return `<label class="who" data-n="${esc(f.nome.toLowerCase())}"><input type="checkbox" value="${esc(f.id)}" ${off||app?'checked':''}><span class="grow">${esc(f.nome)}</span>${app?'<span class="tag blue">marcou no app</span>':''}</label>`}).join('')}</div><div class="row"><button class="btn ghost" id="pc">Cancelar</button><button class="btn" id="ps">Salvar presença</button></div>`;
  $('#ov').classList.add('open');
  const cnt=()=>$('#pcount').textContent=document.querySelectorAll('#plist input:checked').length+' presentes';cnt();
  $('#plist').addEventListener('change',cnt);
  $('#pq').addEventListener('input',e=>{const v=e.target.value.toLowerCase();document.querySelectorAll('#plist .who').forEach(w=>w.style.display=w.dataset.n.includes(v)?'':'none')});
  $('#pall').onclick=()=>{document.querySelectorAll('#plist .who').forEach(w=>{if(w.style.display!=='none')w.querySelector('input').checked=true});cnt()};
  $('#pnone').onclick=()=>{document.querySelectorAll('#plist input').forEach(i=>i.checked=false);cnt()};
  $('#pc').onclick=closeForm;
  $('#ps').onclick=async()=>{const b=$('#ps');b.disabled=true;b.textContent='Salvando…';
    const põe=[],tira=[];document.querySelectorAll('#plist input').forEach(i=>{const pid=ev.data+'_'+i.value,has=S.presenca.some(p=>p.id===pid);if(i.checked&&!has)põe.push({id:pid,filho:i.value,data:ev.data,evento:ev.id});else if(!i.checked&&has)tira.push(pid)});
    if(!await saveMany('presenca',põe)||!await delMany('presenca',tira)){b.disabled=false;b.textContent='Salvar presença';return}
    closeForm();toast('Presença salva')};
}
const curLista=()=>S.listas.find(x=>x.id===route().id);

async function novoCodigo(fid,trocar){const codigo=await bd.codigo(fid,trocar);S.acesso=S.acesso.filter(a=>a.id!==fid).concat({id:fid,filho:fid,codigo,entrou:null})}
/* planilha de filhos: aceita vírgula ou ponto e vírgula, e arquivos salvos pelo Excel */
function lerCSV(t){
  const sep=(t.split('\n')[0].match(/;/g)||[]).length>(t.split('\n')[0].match(/,/g)||[]).length?';':',';
  const L=[[]];let c='',asp=false;
  for(let i=0;i<t.length;i++){const x=t[i];
    if(asp){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else asp=false}else c+=x}
    else if(x==='"')asp=true;else if(x===sep){L[L.length-1].push(c);c=''}
    else if(x==='\n'){L[L.length-1].push(c);c='';L.push([])}else if(x!=='\r')c+=x}
  L[L.length-1].push(c);return L.filter(l=>l.some(x=>x.trim()));
}
async function importarCSV(arq){
  const b=await arq.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){t=new TextDecoder('windows-1252').decode(b)}
  const plano=s=>s.normalize('NFD').replace(ACENTO,'').trim().toLowerCase().replace(/\s+/g,' ');
  const[cab,...ls]=lerCSV(t.replace(/^\uFEFF/,''));const cols=(cab||[]).map(plano),ap={telefone:'tel',whatsapp:'tel',celular:'tel',funcao:'cargo',situacao:'status'};
  if(!cols.includes('nome'))return toast('A planilha precisa ter uma coluna chamada "nome"');
  const tem=new Set(S.filhos.map(f=>plano(f.nome))),novos=[];let rep=0;
  ls.forEach(l=>{const o={status:'Ativo',orixa:'A definir',cargo:'A definir'};cols.forEach((c,i)=>{const k=ap[c]||c,v=(l[i]||'').trim();if(v&&['nome','tel','status','orixa','cargo','guias','junto','obs'].includes(k))o[k]=v});
    if(!STATUS.includes(o.status))o.status='Ativo';if(!o.nome)return;if(tem.has(plano(o.nome))){rep++;return}tem.add(plano(o.nome));novos.push(o)});
  if(!novos.length)return toast(rep?'Todos já estavam cadastrados':'Nenhum nome encontrado na planilha');
  confirmBox(`Cadastrar ${novos.length} ${novos.length===1?'filho':'filhos'}?${rep?` ${rep} com nome repetido ou já cadastrado ${rep===1?'fica':'ficam'} de fora.`:''}`,async()=>{if(await saveMany('filhos',novos)){toast('Filhos cadastrados');location.hash='filhos'}},'Cadastrar');
}

const ACT={
 novoFilho:()=>openForm('Novo filho da casa',F_FILHO(),{status:'Ativo',orixa:'A definir',cargo:'A definir'},async o=>{const id=await save('filhos',o);if(id)location.hash='filho-'+id}),
 delFilho:id=>confirmBox('Excluir o cadastro deste filho? Pagamentos já registrados continuam no financeiro.',async()=>{if(!await del('filhos',id))return;location.hash='filhos';if(accDe(id))try{await bd.tirarAcesso(id);S.acesso=S.acesso.filter(a=>a.id!==id)}catch(e){console.warn(e)}}),
 chip:(id,el)=>{chip=el.dataset.v;render()},
 hChip:(id,el)=>{hChip=el.dataset.v;render()},
 fTab:(id,el)=>{fTab=el.dataset.v;render()},
 fYear:(id,el)=>{fYear+=+el.dataset.k;render()},
 mes:(id,el)=>{ym=shiftYM(ym,+el.dataset.k);render()},
 pagar:id=>pagar(id,ym),
 pagarM:(id,el)=>pagar(id,el.dataset.ym),
 contrib:(id,el)=>toggleContrib(el.dataset.h,id),
 copiaPend:()=>{const p=ativos().filter(f=>!pagoEm(f.id,ym));if(!p.length)return toast('Nenhuma pendência neste mês');copy(`Mensalidades pendentes — ${ymLabel(ym)}\n${S.config.nome}\n\n`+p.map(f=>`• ${f.nome} — ${brl(valorDe(f))}`).join('\n'),'Lista copiada')},
 copiaHom:id=>{const h=S.homen.find(x=>x.id===id),p=homStats(h).falt;if(!p.length)return toast('Todo mundo contribuiu!');copy(`${h.nome} (${fmtD(h.data)}) — contribuição sugerida ${brl(h.valor)}\nFaltam contribuir:\n\n`+p.map(f=>`• ${f.nome}`).join('\n'),'Lista copiada')},
 day:(id,el)=>{calDay=el.dataset.v;render()},
 calMes:(id,el)=>{calYM=shiftYM(calYM,+el.dataset.k);render()},
 novoEvento:(id,el)=>openForm('Novo evento',F_EV(),{data:el.dataset.day||(route().v==='calendario'?calDay:today())},o=>{calDay=o.data;calYM=o.data.slice(0,7);return save('eventos',o)}),
 editEvento:id=>{const e=S.eventos.find(x=>x.id===id);e&&openForm('Editar evento',F_EV(),e,o=>save('eventos',Object.assign({id},o)),()=>del('eventos',id))},
 presenca:id=>{const e=S.eventos.find(x=>x.id===id);e&&presencaDlg(e)},
 novaHom:()=>openForm('Nova homenagem',F_HOM(),{valor:S.config.valor},async o=>{const id=await save('homen',o);if(id)location.hash='homenagem-'+id}),
 editHom:id=>{const h=S.homen.find(x=>x.id===id);h&&openForm('Editar homenagem',F_HOM(),h,o=>save('homen',Object.assign({id},o)),async()=>{if(!await delMany('contrib',S.contrib.filter(c=>c.hom===id).map(c=>c.id)))return;await del('homen',id);location.hash='homenagens'})},
 novoLanche:()=>openForm('Venda de lanches',F_LAN(),{data:ym===curYM()?today():ym+'-01'},o=>save('lanches',o)),
 editLanche:id=>{const l=S.lanches.find(x=>x.id===id);l&&openForm('Editar venda de lanches',F_LAN(),l,o=>save('lanches',Object.assign({id},o)),()=>del('lanches',id))},
 novoLanc:(id,el)=>{const t=el.dataset.t;openForm('Nova '+t.toLowerCase(),F_LANC(t),{data:ym===curYM()?today():ym+'-01'},o=>save('lanc',Object.assign({tipo:t},o)))},
 editLanc:id=>{const l=S.lanc.find(x=>x.id===id);l&&openForm('Editar '+l.tipo.toLowerCase(),F_LANC(l.tipo),l,o=>save('lanc',Object.assign({id,tipo:l.tipo},o)),()=>del('lanc',id))},
 novoItem:()=>openForm('Novo item de estoque',F_EST(),{},o=>save('estoque',o)),
 editItem:id=>{const i=S.estoque.find(x=>x.id===id);i&&openForm('Editar item',F_EST(),i,o=>save('estoque',Object.assign({id},o)),()=>del('estoque',id))},
 qtd:(id,el)=>{const i=S.estoque.find(x=>x.id===id);i&&save('estoque',Object.assign({},i,{qtd:Math.max(0,(+i.qtd||0)+(+el.dataset.k))}))},
 copiaCompras:()=>{const b=baixo();if(!b.length)return toast('Nada para repor');copy(`Lista de compras — ${S.config.nome}\n\n`+b.map(i=>`• ${i.item} (tem ${i.qtd} ${i.un||''}, mínimo ${i.min})`).join('\n'),'Lista copiada')},
 novaLista:()=>openForm('Nova lista de obrigação',F_LISTA(),{},async o=>{const id=await save('listas',Object.assign(o,{blocos:[]}));if(id)location.hash='lista-'+id}),
 editLista:id=>{const l=S.listas.find(x=>x.id===id);l&&openForm('Dados da lista',F_LISTA(),l,o=>saveLista(Object.assign({},l,o)))},
 dupLista:id=>{const l=S.listas.find(x=>x.id===id);if(!l)return;openForm('Duplicar lista',F_LISTA(),Object.assign({},l,{data:''}),async o=>{const nl=Object.assign({},l,o,{blocos:(l.blocos||[]).map(b=>({nome:b.nome,itens:(b.itens||[]).map(i=>({id:uid(),n:i.n,q:i.q,ok:false}))}))});delete nl.id;const nid=await save('listas',nl);if(nid)location.hash='lista-'+nid})},
 delLista:id=>confirmBox('Excluir esta lista?',()=>{del('listas',id);location.hash='listas'}),
 pdfLista:id=>{const l=S.listas.find(x=>x.id===id);l&&pdfLista(l)},
 txtLista:id=>{const l=S.listas.find(x=>x.id===id);l&&copy(listaTxt(l),'Lista copiada')},
 delBloco:(id,el)=>{const l=curLista();confirmBox('Excluir o bloco "'+l.blocos[+el.dataset.b].nome+'" e seus itens?',()=>{const bs=l.blocos.slice();bs.splice(+el.dataset.b,1);saveLista(Object.assign({},l,{blocos:bs}))})},
 delItem:(id,el)=>{const l=curLista();const bs=JSON.parse(JSON.stringify(l.blocos));bs[+el.dataset.b].itens.splice(+el.dataset.i,1);saveLista(Object.assign({},l,{blocos:bs}))},
 okItem:(id,el)=>{const l=curLista();const bs=JSON.parse(JSON.stringify(l.blocos));const it=bs[+el.dataset.b].itens[+el.dataset.i];it.ok=!it.ok;saveLista(Object.assign({},l,{blocos:bs}))},
 delHist:id=>confirmBox('Excluir este registro do histórico?',()=>del('hist',id)),
 delPres:id=>del('presenca',id),
 addTipo:()=>{const d=document.createElement('div');d.className='row tipo';d.style.marginBottom='8px';d.innerHTML='<input class="inp grow" name="tn" placeholder="Nome do tipo" aria-label="Nome do tipo"><input type="color" name="tc" value="#2f8fcf" aria-label="Cor" style="width:52px;height:44px;border:1px solid var(--line);border-radius:10px;padding:3px;background:var(--card)"><button type="button" class="ib" data-act="rmTipo" aria-label="Remover tipo">✕</button>';$('#tiposBox').appendChild(d);d.querySelector('input').focus()},
 rmTipo:(id,el)=>el.closest('.tipo').remove(),
 /* acesso */
 criarLinks:async(id,el)=>{el.disabled=true;const sem=S.filhos.filter(f=>f.status!=='Desligado'&&!accDe(f.id));
  try{for(let i=0;i<sem.length;i+=8){el.textContent=`Criando… ${i} de ${sem.length}`;await Promise.all(sem.slice(i,i+8).map(f=>novoCodigo(f.id)))}toast('Links criados')}catch(e){console.warn(e);toast('Faltaram alguns. Toque de novo para continuar.')}render()},
 criarLink:async id=>{try{await novoCodigo(id)}catch(e){toast(msgErro(e))}render()},
 copiaConvite:id=>copy(convite(accDe(id)),'Convite copiado'),
 trocarLink:id=>confirmBox(`Criar um link novo para ${nomeF(id)}? O antigo para de funcionar e a pessoa precisa entrar de novo.`,async()=>{try{await novoCodigo(id,true);toast('Link trocado. Envie o novo.')}catch(e){toast(msgErro(e))}render()},'Trocar link'),
 tirarAcesso:id=>confirmBox(`Tirar o acesso de ${nomeF(id)} ao app?`,async()=>{try{await bd.tirarAcesso(id);S.acesso=S.acesso.filter(a=>a.id!==id);toast('Acesso retirado')}catch(e){toast(msgErro(e))}render()},'Tirar acesso'),
 ligarMe:async()=>{const fid=$('#selfPick').value;if(!fid)return toast('Escolha sua ficha');try{souEu(await bd.ligarFicha(fid))}catch(e){toast(msgErro(e))}render()},
 desligarMe:async()=>{try{souEu(await bd.ligarFicha(''))}catch(e){toast(msgErro(e))}render()},
 /* entrada */
 telaAdm:()=>{telaAdmin=true;avisoEntrada='';render()},
 telaFilho:()=>{telaAdmin=false;avisoEntrada='';render()},
 tentar:()=>iniciar(),
 demoFilho:async()=>{preview=false;location.hash='inicio';await abrir(await bd.entrarDemo(false))},
 demoAdmin:async()=>{preview=false;location.hash='inicio';await abrir(await bd.entrarDemo(true))},
 sair:()=>confirmBox(me.admin?'Sair da administração neste aparelho?':'Sair do app neste aparelho? Para voltar, você vai precisar do seu link ou código.',async()=>{await bd.sair();delete localStorage.codigo;location.href=location.pathname},'Sair'),
 letra:()=>{localStorage.letra=((+localStorage.letra||0)+1)%3;render();toast(['Letra grande','Letra bem grande','Letra normal'][+localStorage.letra])},
 instalar:async()=>{const p=pedidoInst;pedidoInst=null;if(p){p.prompt();await p.userChoice}render()},
 semInstalar:()=>{localStorage.semInstalar=1;render()},
 importar:()=>{const i=document.createElement('input');i.type='file';i.accept='.csv,text/csv';i.onchange=()=>i.files[0]&&importarCSV(i.files[0]);i.click()},
 backup:async()=>{try{baixar('terreiro-'+today()+'.json',new Blob([JSON.stringify(await bd.tudo(),null,1)],{type:'application/json'}))}catch(e){toast('Não foi possível baixar. Confira a internet.')}},
 preview:()=>{preview=true;location.hash='inicio';render()},
 sairPreview:()=>{preview=false;location.hash='acesso';render()},
 /* filho */
 vou:id=>saveMem(m=>{const v=Object.assign({},m.vou||{});v[id]?delete v[id]:v[id]=true;return{vou:v}}),
 marcarPres:id=>{const e=S.eventos.find(x=>x.id===id);if(!e)return;saveMem(m=>{const p=Object.assign({},m.pres||{});p[e.data]?delete p[e.data]:p[e.data]=e.id;return{pres:p}}).then(ok=>ok&&toast('Presença atualizada'))},
 claim:(id,el)=>{const k=el.dataset.k;saveMem(m=>{const it=Object.assign({},m.itens||{});it[k]?delete it[k]:it[k]=true;return{itens:it}})},
 tirarProm:(id,el)=>{const h=el.dataset.h;saveMem(m=>{const p=Object.assign({},m.prom||{});delete p[h];return{prom:p}})},
 hTab:(id,el)=>{hTab=el.dataset.v;q='';render()},
 gChip:(id,el)=>{gChip=el.dataset.v;render()},
 enviarFotos:(id,el)=>enviarDlg(el.dataset.album,el.dataset.ref),
 verFoto:(id,el)=>verFoto(el.dataset.i,el),
 baixarFoto:(id,el)=>baixarFoto(el.dataset.i),
 apagarFoto:(id,el)=>apagarFoto(el.dataset.i),
 copiaLeva:id=>{const h=S.homen.find(x=>x.id===id);h&&copy(levaTxt(h),'Lista copiada')},
 leva:(id,el)=>{const k=el.dataset.k;const cur=+(((myLeva()||{}).itens||{})[k]||0);setLeva(k,Math.max(0,cur+(+el.dataset.d)))},
 atribuir:(id,el)=>{const h=S.homen.find(x=>x.id===el.dataset.h),iid=el.dataset.i,it=hItens(h).find(i=>i.id===iid);if(!it)return;
   openForm('Atribuir: '+it.n,[{k:'filho',l:'Filho(a)',t:'select',o:filhoOpts(),req:1},{k:'q',l:'Quantidade (0 tira a atribuição)',t:'number',d:Math.max(1,(+it.q||1)-got(h,it))}],{},o=>{const at=JSON.parse(JSON.stringify(h.atrib||{}));const mm=at[iid]=at[iid]||{};if(+o.q>0)mm[o.filho]={n:nomeF(o.filho),q:+o.q};else delete mm[o.filho];return save('homen',Object.assign({},h,{atrib:at}))})},
 delHomItem:(id,el)=>{const h=S.homen.find(x=>x.id===el.dataset.h),iid=el.dataset.i,it=hItens(h).find(i=>i.id===iid);confirmBox(`Excluir "${it?it.n:'item'}" da lista? Quem marcou que ia levar perde a marcação.`,()=>{const at=Object.assign({},h.atrib||{});delete at[iid];save('homen',Object.assign({},h,{itens:hItens(h).filter(i=>i.id!==iid),atrib:at}))})}
};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-chip]');if(a)pendingChip=a.dataset.chip;
  const ad=e.target.closest('a[data-day]');if(ad){calDay=ad.dataset.day;calYM=calDay.slice(0,7)}
  const b=e.target.closest('[data-act]');if(!b)return;const f=ACT[b.dataset.act];if(!f)return;
  if(b.type!=='checkbox')e.preventDefault();f(b.dataset.id,b)});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;render()}});
document.addEventListener('submit',async e=>{
  const fm=e.target,id=fm.id;
  if(fm.closest('#main'))fm.dataset.enviado=1; // já foi enviado: não é mais rascunho
  if(id==='fcod'||id==='fadmin'){e.preventDefault();delete fm.dataset.enviado;const fd=new FormData(fm),b=fm.querySelector('.btn:not(.ghost)');b.disabled=true;b.textContent='Entrando…';
    try{
      if(id==='fadmin')return await abrir(await bd.entrarAdmin(String(fd.get('email')).trim(),String(fd.get('senha'))));
      const c=codLimpo(fd.get('codigo')),eu=await bd.entrarCodigo(c);
      if(eu.filho){localStorage.codigo=c;return await abrir(eu)}
      avisoEntrada='Código não encontrado. Confira as letras e tente de novo.';
    }catch(x){console.warn(x);avisoEntrada=semRede(x)?'Sem internet. Confira a conexão e tente de novo.':x.code==='invalid_credentials'?'E-mail ou senha incorretos.':x.status===429?'Muita gente entrando ao mesmo tempo. Espere alguns minutos e tente de novo.':/administração/.test(x.message||'')?x.message:'Não foi possível entrar agora. Tente de novo.'}
    return render()}
  if(fm.classList.contains('addf')){e.preventDefault();const l=curLista();const fd=new FormData(fm);const bs=JSON.parse(JSON.stringify(l.blocos||[]));bs[+fm.dataset.b].itens=(bs[+fm.dataset.b].itens||[]).concat({id:uid(),n:String(fd.get('n')).trim(),q:String(fd.get('q')||'').trim(),ok:false});await saveLista(Object.assign({},l,{blocos:bs}));const nf=document.querySelector(`.addf[data-b="${fm.dataset.b}"] input`);nf&&nf.focus();return}
  if(id==='addHomItem'){e.preventDefault();const h=S.homen.find(x=>x.id===route().id);const fd=new FormData(fm);await save('homen',Object.assign({},h,{itens:hItens(h).concat({id:uid(),cat:String(fd.get('cat')),n:String(fd.get('n')).trim(),q:Math.max(1,+fd.get('q')||1),un:String(fd.get('un')||'').trim()})}));const f2=document.querySelector('#addHomItem [name=n]');if(f2){f2.focus()}return}
  if(fm.classList.contains('prom')){e.preventDefault();const fd=new FormData(fm),h=fm.dataset.h;if(await saveMem(m=>{const p=Object.assign({},m.prom||{});p[h]={v:+String(fd.get('v')).replace(',','.')||0,obs:String(fd.get('obs')||'').trim(),data:today()};return{prom:p}}))toast('Contribuição registrada. Obrigado!');return}
  if(!['cfg','fdados','fhist','fpres','addBloco'].includes(id))return;
  e.preventDefault();const fd=new FormData(fm);
  if(id==='cfg'){const ns=fd.getAll('tn'),cs=fd.getAll('tc');const ts=ns.map((n,i)=>({n:String(n).trim(),c:cs[i]})).filter(t=>t.n);
    if(await saveConfig({nome:String(fd.get('nome')||'').trim()||'Meu terreiro',sacerdote:String(fd.get('sacerdote')||'').trim(),valor:+fd.get('valor')||0,venc:Math.min(28,Math.max(1,+fd.get('venc')||10)),inicio:String(fd.get('inicio')||curYM()),dias:+fd.get('dias')||30,tipos:ts.length?ts:DEF_TIPOS}))toast('Ajustes salvos')}
  if(id==='fdados'){const f=filho(route().id);const o={};F_FILHO().forEach(x=>{let v=fd.get(x.k);if(x.t==='number')v=v===''?'':+String(v).replace(',','.');o[x.k]=typeof v==='string'?v.trim():v});if(await save('filhos',Object.assign({},f,o)))toast('Dados salvos')}
  if(id==='fhist'){if(await save('hist',{filho:route().id,data:fd.get('data'),texto:String(fd.get('texto')).trim()}))toast('Registro adicionado')}
  if(id==='fpres'){const d=fd.get('data'),fid=route().id;const ev=S.eventos.find(x=>x.data===d);if(await save('presenca',{id:d+'_'+fid,filho:fid,data:d,evento:ev?ev.id:''}))toast('Presença registrada')}
  if(id==='addBloco'){const l=curLista();await saveLista(Object.assign({},l,{blocos:(l.blocos||[]).concat({nome:String(fd.get('nome')).trim(),itens:[]})}))}
});

if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
lastV=route().v;iniciar();
}
