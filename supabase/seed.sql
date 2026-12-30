-- Dados de teste para o Supabase LOCAL. Roda só com "npm run db:resetar", nunca no projeto do cliente.
-- Tudo aqui é inventado. Não coloque dados reais de filhos de santo neste arquivo: ele vai para o GitHub.
--
-- Administração:  admin@terreiro.local  /  senha: terreiro-local
-- Filho de teste: http://localhost:5173/?c=TESTE234

do $$
declare v_admin uuid := '00000000-0000-4000-8000-000000000001';
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change, email_change_token_new)
  values ('00000000-0000-0000-0000-000000000000', v_admin, 'authenticated', 'authenticated', 'admin@terreiro.local',
          extensions.crypt('terreiro-local', extensions.gen_salt('bf')), now(),
          '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_admin, v_admin::text,
          jsonb_build_object('sub', v_admin::text, 'email', 'admin@terreiro.local', 'email_verified', true),
          'email', now(), now(), now());

  insert into public.admins (uid) values (v_admin);
end $$;

insert into public.docs (col, id, data) values
  ('filhos', 'filho-teste-1', '{"nome":"Ana Teste","status":"Ativo","orixa":"Oxum","funcao":"Médium de incorporação","telefone":"51900000001"}'),
  ('filhos', 'filho-teste-2', '{"nome":"Bruno Teste","status":"Ativo","orixa":"Ogum","funcao":"Ogã","telefone":"51900000002"}'),
  ('filhos', 'filho-teste-3', '{"nome":"Carla Desligada","status":"Desligado","orixa":"Iemanjá","funcao":"A definir"}');

-- o link do filho de teste: ?c=TESTE234
insert into public.acessos (filho, codigo) values ('filho-teste-1', 'TESTE234');
