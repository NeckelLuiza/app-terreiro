# App do Terreiro

Site que se instala no celular como aplicativo, sem loja. A administração entra com e-mail e senha;
cada filho de santo entra por um link pessoal enviado no WhatsApp.

React + TypeScript + Vite no front, Supabase no back.

## Rodar

```
npm install
npm run dev
```

Abre em http://localhost:5173 em **modo demonstração**: dados inventados, nada é salvo.
Para usar o banco de verdade, copie `.env.example` para `.env.local` e preencha.

| Comando | O que faz |
|---|---|
| `npm run dev` | abre o app para desenvolver |
| `npm run build` | confere os tipos e gera a versão final em `dist/` |
| `npm run preview` | abre a versão final gerada |
| `npm run db:iniciar` / `db:parar` | liga e desliga o Supabase local (precisa do Docker) |
| `npm run db:resetar` | recria o banco local com as migrações e os dados de teste |
| `npm run db:migracao nome` | cria uma migração nova para mudar o banco |
| `npm run db:enviar` | aplica as migrações no projeto do supabase.com ligado |

Mais detalhes do banco em [`supabase/README.md`](supabase/README.md).

## Onde fica cada coisa

```
src/
  telas/              uma pasta por tela
    entrada/            entrar no app, sem conexão
    filho/              o que os filhos de santo veem
      inicio/  agenda/  homenagens/  listas/
    admin/              o que a administração vê
      inicio/  calendario/  homenagens/  filhos/  acesso/  mensalidades/
      lanches/  financeiro/  listas/  estoque/  ajustes/  mais/
    fotos/              galeria, igual para os dois
  componentes/        peças usadas em mais de uma tela
    basicos/            botão, cartão, lista, etiqueta, filtros…
    formulario/         formulário montado a partir de uma lista de campos
    dialogo/            janelas: formulário, confirmação, copiar texto
    estrutura/          menu, barra de baixo e cabeçalho das telas
    calendario/  eventos/  homenagens/  fotos/
  regras/             contas e regras da casa (atrasos, saldo, sumidos…), sem nada de tela
  dados/              estado do app e conversa com o banco
  utilitarios/        datas, textos, avisos, instalação
  estilos/            cores, fontes, campos e classes gerais
  App.tsx             endereço de cada tela
public/               ícones, manifesto e o que faz o app abrir sem internet
supabase/             banco de dados (back): migrações, configuração local e dados de teste
docs/back.md          o que o front espera do back
```

## Combinados

- **Tela nova:** crie a pasta em `telas/`, registre o endereço em `App.tsx` e, se for para o menu, em
  `componentes/estrutura/navegacao.ts`.
- **CSS ao lado do componente**, com o mesmo nome (`Botao.tsx`, `Botao.css`). Cores só em `estilos/cores.css`.
- **Usou em duas telas?** Vai para `componentes/`. Só em uma? Fica na pasta da tela.
- **Conta ou regra** fica em `regras/`, não dentro da tela.
- **As telas nunca chamam o Supabase:** leem com `useCasa()` e gravam com `salvar`, `excluir`… de `dados/casa.ts`.
- **Os filhos são, na maioria, idosos:** letra e botões grandes, textos curtos, poucas opções por tela.

## Dados pessoais

Religião é dado sensível na LGPD. Planilhas (`*.csv`), a pasta `esboço/` e os arquivos `.env` ficam fora do GitHub:
não force o envio deles.
