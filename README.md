# App do Terreiro

Site que se instala no celular como aplicativo (PWA), sem loja. A administração entra com e-mail e senha;
cada filho de santo entra por um link pessoal enviado no WhatsApp.

## Ver a demonstração

```
npm run dev
```

Abra http://localhost:8000. Enquanto `app/config.js` estiver vazio, o app usa dados inventados e não salva nada.
Depois de publicado, a demonstração continua disponível em `endereço/?demo`.

## Colocar no ar

1. **Banco.** Crie um projeto em supabase.com (plano Free, região São Paulo), de preferência com um e-mail da casa.
   Em **SQL Editor**, cole `supabase/banco.sql` inteiro e clique em **Run**.
2. **Entrada dos filhos.** Em **Authentication → Sign In / Providers**, ligue **Anonymous sign-ins** e mantenha
   permitido o cadastro de novos usuários (sem ler nada até ter um código válido).
   Em **Authentication → Rate Limits**, aumente o limite de entradas anônimas (ex.: 300 por hora): o padrão é baixo
   e trava se muita gente entrar pela mesma internet do terreiro.
3. **Administração.** Em **Authentication → Users → Add user**, crie o usuário com e-mail e senha forte (já confirmado).
   Depois rode no SQL Editor, trocando o e-mail:
   ```sql
   insert into public.admins (uid) select id from auth.users where email = 'EMAIL-DA-ADMINISTRACAO';
   ```
4. **Ligação.** Preencha `app/config.js` com o endereço do projeto e a chave **publishable**.
   Nunca use a chave `secret` / `service_role`.
5. **Publicar.** Envie a pasta `app/` para uma hospedagem estática com HTTPS (Cloudflare Pages, Netlify...).
   Não há etapa de build.
6. **Casa.** Entre como administração, importe a planilha de filhos (CSV com coluna `nome`; `telefone` é opcional),
   confira os Ajustes e envie os links em **Mais → Acesso dos filhos**. Teste com uma ou duas pessoas primeiro.

## Cuidados

- **Dados pessoais.** Religião é dado sensível na LGPD. Planilhas e a pasta `esboço/` estão no `.gitignore`: não as envie ao GitHub.
- **O link é a chave.** Quem tem o link entra como aquela pessoa. Perdeu o celular? Use **Trocar link**.
- **Cópia de segurança.** O plano gratuito não garante backup: use **Ajustes → Baixar cópia dos dados** com frequência (fotos não incluídas).
- **Espaço.** Fotos são reduzidas antes do envio; vídeos (até 32 MB) ocupam rápido o espaço gratuito.

## Arquivos

| Arquivo | O que é |
|---|---|
| `app/app.js`, `app/app.css` | telas e regras |
| `app/banco.js` | conversa com o Supabase |
| `app/demo.js` | dados da demonstração |
| `app/sw.js` | abre o app mesmo com internet ruim |
| `supabase/banco.sql` | tabelas e regras de segurança |
