# O que o front espera do back

O front só conversa com o back por uma interface: [`src/dados/banco.ts`](../src/dados/banco.ts).
O formato de cada registro está em [`src/dados/tipos.ts`](../src/dados/tipos.ts).
Quem traduz isso para o Supabase é [`src/dados/bancoSupabase.ts`](../src/dados/bancoSupabase.ts): se o banco mudar,
só esse arquivo do front muda.

## Como está hoje

`supabase/banco.sql` guarda tudo na tabela `docs (col, id, data jsonb)`, com a segurança em RLS.

| No front | `col` no banco | Filho lê | Filho grava |
|---|---|---|---|
| `configuracao` | `config` | sim | não |
| `eventos` | `eventos` | sim | não |
| `homenagens` | `homen` | sim | não |
| `listas` | `listas` | as da casa e as dele | não |
| `itensQueLevam` | `leva` | sim | só o dele |
| `fotos` | `fotos` | sim | só as dele |
| `respostas` | `membros` | só as dele | só as dele |
| `filhos` | `filhos` | não | não |
| `mensalidades` | `mensal` | não | não |
| `contribuicoes` | `contrib` | não | não |
| `lancamentos` | `lanc` | não | não |
| `lanches` | `lanches` | não | não |
| `estoque` | `estoque` | não | não |
| `presencas` | `presenca` | não | não |
| `historico` | `hist` | não | não |

Funções usadas: `quem_sou`, `entrar`, `codigo_do_filho`, `ligar_minha_ficha`. Também: tabela `acessos`,
bucket privado `fotos` e atualização ao vivo da tabela `docs`.

O banco lê de dentro do `data` só estes campos, que não podem mudar de nome sem combinar: `status` e `nome` em
`filhos`; `filho` em `listas`; `nome` em `leva` e `fotos`.

## Pendências

- [ ] **Configuração inicial com nomes antigos.** O `insert` no fim de `banco.sql` usa `sacerdote`, `valor`, `venc`,
  `inicio` e `dias`. O front agora lê `dirigente`, `mensalidade`, `diaVencimento`, `cobrarDesde` e `diasSumido`.
  Sem a troca, o app abre com os valores padrão e a cobrança começa sempre no mês atual, até alguém salvar os Ajustes.
- [ ] **Projeto no Supabase** (plano Free, região São Paulo): rodar `banco.sql` no SQL Editor.
- [ ] **Entrada dos filhos:** ligar *Anonymous sign-ins* em Authentication → Sign In / Providers e aumentar o limite de
  entradas anônimas em Rate Limits (ex.: 300 por hora). O padrão trava quando muita gente entra pela internet do terreiro.
- [ ] **Administração:** criar o usuário em Authentication → Users e rodar
  `insert into public.admins (uid) select id from auth.users where email = 'EMAIL-DA-ADMINISTRACAO';`
- [ ] **Passar ao front** o endereço do projeto e a chave **publishable** (nunca a `secret` / `service_role`).
- [ ] **Hospedagem com HTTPS:** publicar a pasta `dist/` gerada por `npm run build`, com `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_CHAVE` configuradas.
- [ ] **Cópia de segurança:** o plano gratuito não garante backup automático.
