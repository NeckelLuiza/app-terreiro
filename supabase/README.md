# Banco de dados (Supabase)

```
supabase/
  config.jsonc      configuração do Supabase local (login anônimo ligado, limites, portas)
  migrations/       cada mudança no banco, em ordem; o nome começa pela data e hora
  seed.sql          dados inventados para testar no Supabase local
```

O banco é sempre o resultado de rodar as migrações em ordem. **Nunca edite uma migração que já foi enviada**:
crie uma nova.

## Supabase local (no seu computador)

Precisa do **Docker Desktop** aberto.

| Comando | O que faz |
|---|---|
| `npm run db:iniciar` | liga o Supabase local e mostra o endereço e as chaves |
| `npm run db:parar` | desliga |
| `npm run db:resetar` | apaga o banco local, roda todas as migrações e o `seed.sql` |
| `npm run db:migracao nome-da-mudanca` | cria um arquivo de migração novo, vazio, em `migrations/` |

Para o app usar o banco local, crie `.env.local` na raiz do projeto com:

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_CHAVE=<a "Publishable key" que o db:iniciar mostra>
```

Painel do banco local: http://127.0.0.1:54323. Contas de teste estão no topo do `seed.sql`.

## Projeto no supabase.com (desenvolvimento ou o da casa)

Uma vez por computador e por projeto:

```
npx supabase login
npx supabase link --project-ref <id do projeto>
```

Depois, para aplicar as migrações novas: `npm run db:enviar`. O `seed.sql` **não** vai para lá.

O `config.jsonc` vale só para o local. No projeto do supabase.com, ajuste à mão no painel:

- **Authentication → Sign In / Providers:** ligar *Anonymous sign-ins*.
- **Authentication → Rate Limits:** entradas anônimas em 300 por hora (o padrão trava com muita gente na mesma internet).
- **Authentication → Users → Add user:** criar a administração (e-mail e senha forte, já confirmado) e rodar no SQL Editor:
  `insert into public.admins (uid) select id from auth.users where email = 'EMAIL-DA-ADMINISTRACAO';`
