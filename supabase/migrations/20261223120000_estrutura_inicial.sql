-- Terreiro — estrutura inicial do banco (antes era supabase/banco.sql)
-- Aplicada pelo Supabase CLI (veja supabase/README.md). Pode rodar de novo sem perder dados, inclusive num banco
-- criado à mão com o antigo banco.sql. Mudanças novas no banco vão em migrações novas, nunca aqui.
--
-- Como funciona:
--   docs     guarda tudo (fichas, eventos, homenagens...), um registro por linha: col = tipo, data = conteúdo
--   admins   quem é da administração (entra com e-mail e senha)
--   acessos  o código pessoal de cada filho (vai no link do WhatsApp)
--   sessoes  quais aparelhos já entraram com o código de cada filho

create table if not exists public.docs (
  col  text not null check (col in ('config','filhos','mensal','lanc','lanches','contrib','hist','presenca',
                                    'estoque','eventos','homen','listas','membros','leva','fotos')),
  id   text not null check (length(id) between 1 and 80),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  atualizado timestamptz not null default now(),
  primary key (col, id)
);
create table if not exists public.admins (
  uid   uuid primary key references auth.users(id) on delete cascade,
  filho text
);
create table if not exists public.acessos (
  filho  text primary key,
  codigo text not null unique,
  criado timestamptz not null default now(),
  entrou timestamptz
);
create table if not exists public.sessoes (
  uid   uuid primary key references auth.users(id) on delete cascade,
  filho text not null references public.acessos(filho) on delete cascade
);
create index if not exists sessoes_filho on public.sessoes(filho);

-- ---------- quem está usando ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where uid = (select auth.uid()));
$$;

-- devolve a ficha ligada a este aparelho; ficha apagada ou "Desligado" perde o acesso na hora
create or replace function public.meu_filho() returns text
language sql stable security definer set search_path = '' as $$
  select s.filho from public.sessoes s
  join public.docs d on d.col = 'filhos' and d.id = s.filho
  where s.uid = (select auth.uid()) and coalesce(d.data->>'status','Ativo') <> 'Desligado';
$$;

create or replace function public.quem_sou() returns json
language sql stable security definer set search_path = '' as $$
  with eu as (
    select public.is_admin() as admin,
           coalesce((select a.filho from public.admins a where a.uid = auth.uid()), public.meu_filho()) as filho
  )
  select json_build_object('admin', eu.admin, 'filho', eu.filho,
    'nome', (select d.data->>'nome' from public.docs d where d.col = 'filhos' and d.id = eu.filho))
  from eu;
$$;

-- o filho abre o link (ou digita o código) e este aparelho fica ligado à ficha dele
create or replace function public.entrar(p_codigo text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_filho text;
begin
  if auth.uid() is null then raise exception 'sem sessão'; end if;
  select a.filho into v_filho
    from public.acessos a
    join public.docs d on d.col = 'filhos' and d.id = a.filho
   where a.codigo = upper(regexp_replace(coalesce(p_codigo,''), '[^A-Za-z0-9]', '', 'g'))
     and coalesce(d.data->>'status','Ativo') <> 'Desligado';
  if v_filho is null then return json_build_object('admin', false, 'filho', null); end if;
  insert into public.sessoes (uid, filho) values (auth.uid(), v_filho)
    on conflict (uid) do update set filho = excluded.filho;
  update public.acessos set entrou = now() where filho = v_filho;
  return public.quem_sou();
end $$;

-- cria (ou devolve) o código de um filho; p_trocar = true invalida o antigo e desconecta os aparelhos
create or replace function public.codigo_do_filho(p_filho text, p_trocar boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
declare v text; b bytea;
        letras constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; -- sem I, L, O, 0 e 1, que confundem
begin
  if not public.is_admin() then raise exception 'só a administração'; end if;
  if not exists (select 1 from public.docs where col = 'filhos' and id = p_filho) then raise exception 'ficha não encontrada'; end if;
  if p_trocar then delete from public.acessos where filho = p_filho; end if;
  select codigo into v from public.acessos where filho = p_filho;
  if v is not null then return v; end if;
  -- 8 letras/números tirados de bytes aleatórios do uuid
  b := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  select string_agg(substr(letras, 1 + get_byte(b, i) % 31, 1), '') into v
    from unnest(array[0,1,2,3,4,5,10,11]) as i;
  insert into public.acessos (filho, codigo) values (p_filho, v);
  return v;
end $$;

-- a administração liga a própria conta à sua ficha de filho
create or replace function public.ligar_minha_ficha(p_filho text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'só a administração'; end if;
  update public.admins set filho = nullif(p_filho, '') where uid = auth.uid();
  return public.quem_sou();
end $$;

-- o nome que aparece em "quem leva" e nas fotos vem sempre da ficha, não do aparelho
create or replace function public.docs_antes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.atualizado := now();
  if auth.uid() is not null and not public.is_admin() and new.col in ('leva','fotos') then
    new.data := jsonb_set(new.data, '{nome}',
      coalesce((select d.data->'nome' from public.docs d where d.col = 'filhos' and d.id = new.id), '"Filho"'::jsonb));
  end if;
  return new;
end $$;
drop trigger if exists docs_antes on public.docs;
create trigger docs_antes before insert or update on public.docs for each row execute function public.docs_antes();

-- ---------- segurança (RLS) ----------
alter table public.docs    enable row level security;
alter table public.admins  enable row level security;
alter table public.acessos enable row level security;
alter table public.sessoes enable row level security;

drop policy if exists admin_tudo    on public.docs;
drop policy if exists filho_le      on public.docs;
drop policy if exists filho_cria    on public.docs;
drop policy if exists filho_muda    on public.docs;
drop policy if exists admin_ve      on public.acessos;
drop policy if exists admin_revoga  on public.acessos;

create policy admin_tudo on public.docs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- o filho lê a agenda, as homenagens, quem leva, as fotos, as listas da casa e as dele. Fichas e dinheiro, não.
create policy filho_le on public.docs for select to authenticated using (
  (select public.meu_filho()) is not null and (
    col in ('config','eventos','homen','leva','fotos')
    or (col = 'listas' and coalesce(data->>'filho','') in ('', (select public.meu_filho())))
    or (col = 'membros' and id = (select public.meu_filho()))
  ));
-- e só grava o que é dele
create policy filho_cria on public.docs for insert to authenticated
  with check (col in ('membros','leva','fotos') and id = (select public.meu_filho()));
create policy filho_muda on public.docs for update to authenticated
  using (col in ('membros','leva','fotos') and id = (select public.meu_filho()))
  with check (col in ('membros','leva','fotos') and id = (select public.meu_filho()));

create policy admin_ve     on public.acessos for select to authenticated using ((select public.is_admin()));
create policy admin_revoga on public.acessos for delete to authenticated using ((select public.is_admin()));

revoke all on public.docs, public.admins, public.acessos, public.sessoes from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant select, delete on public.acessos to authenticated;
revoke execute on function public.is_admin(), public.meu_filho(), public.quem_sou(), public.entrar(text),
  public.codigo_do_filho(text, boolean), public.ligar_minha_ficha(text), public.docs_antes() from public, anon;
grant execute on function public.is_admin(), public.meu_filho(), public.quem_sou(), public.entrar(text),
  public.codigo_do_filho(text, boolean), public.ligar_minha_ficha(text) to authenticated;

-- ---------- fotos (privadas; cada filho envia para a própria pasta) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 33554432, array['image/*','video/*'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists fotos_ver    on storage.objects;
drop policy if exists fotos_enviar on storage.objects;
drop policy if exists fotos_apagar on storage.objects;
create policy fotos_ver on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and ((select public.is_admin()) or (select public.meu_filho()) is not null));
create policy fotos_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and ((select public.is_admin()) or (storage.foldername(name))[1] = (select public.meu_filho())));
create policy fotos_apagar on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and ((select public.is_admin()) or (storage.foldername(name))[1] = (select public.meu_filho())));

-- ---------- atualização ao vivo ----------
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- ---------- configuração inicial da casa ----------
-- os nomes dos campos são os que o front lê (ConfiguracaoDaCasa em src/dados/tipos.ts)
insert into public.docs (col, id, data) values ('config', 'casa',
  jsonb_build_object('nome','Terreiro Ogum e Iemanjá','dirigente','','mensalidade',50,'diaVencimento',10,
                     'cobrarDesde',to_char(now() at time zone 'America/Sao_Paulo','YYYY-MM'),'diasSumido',30))
on conflict do nothing;

-- banco criado com a versão antiga deste arquivo: troca os nomes antigos pelos novos, sem perder o que já foi salvo
update public.docs d set data = (d.data - array['sacerdote','valor','venc','inicio','dias']) || (
    select coalesce(jsonb_object_agg(novo, d.data->antigo), '{}'::jsonb)
      from (values ('sacerdote','dirigente'),('valor','mensalidade'),('venc','diaVencimento'),
                   ('inicio','cobrarDesde'),('dias','diasSumido')) as t(antigo, novo)
     where d.data ? antigo and not d.data ? novo)
 where d.col = 'config' and d.id = 'casa' and d.data ?| array['sacerdote','valor','venc','inicio','dias'];
