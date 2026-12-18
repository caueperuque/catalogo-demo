# Catálogo digital — demonstração

Demonstração de catálogo digital da BM Softwares para lojas de roupa: o cliente vê as peças, escolhe tamanho e cor, monta a sacola e consulta a disponibilidade pelo WhatsApp da loja. A loja "Aurora" é fictícia.

Não é uma loja virtual: não há pagamento online nem controle de estoque. O site é a vitrine e o ponto de partida da conversa.

## Como rodar

```bash
npm install
npm run dev
```

- Loja: http://localhost:3000
- Painel do lojista: http://localhost:3000/painel

## O que tem

- **Vitrine** em grade, com filtro por categoria e busca.
- **Peça**: foto, descrição, cor, tamanho e quantidade.
- **Sacola** salva no navegador do cliente e consulta pronta para o WhatsApp.
- **Painel do lojista**: cadastrar, editar e excluir peças, com preço, foto, tamanhos e cores, e marcar como esgotada.

## Painel em modo demonstração

Nesta demo o painel não tem login e grava no `localStorage` do navegador de quem está usando: serve para o lojista experimentar o cadastro, mas o que ele cadastra não aparece para outras pessoas.

Para uma loja de verdade, o que muda é só `src/lib/catalog-store.ts`: as mesmas funções (`useProducts`, `saveProduct`, `removeProduct`, `setSoldOut`) passam a ler e gravar em um banco de dados, as fotos vão para um armazenamento de arquivos e `/painel` ganha login. As telas não mudam.

## Como adaptar para uma loja

O que muda de uma loja para outra está em `src/data/store.ts`:

- `name`, `kind`, `headline`, `tagline`, `city`
- `whatsapp`: número que recebe as consultas, só dígitos, com DDI (ex.: `5518999999999`)
- `brand`: cor de destaque no tema claro e no escuro
- `categories` e `sizeOptions`
- `seedProducts`: peças iniciais. Para usar foto, coloque o arquivo em `public/pecas/` e preencha `image` (ex.: `"/pecas/camisa-linho.jpg"`). Peças sem foto usam o desenho de exemplo (`art`).

## Estrutura

```
src/
  app/          layout, loja (/) e painel (/painel)
  components/   vitrine, peça, sacola e painel
  data/         store.ts (conteúdo da loja)
  lib/          catálogo, sacola, consulta, imagem e formatação
```

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS, React Hook Form e next-themes.

## Lojas de verdade (multi-loja)

Além da loja de exemplo (`/` e `/painel`, que salvam só no navegador), o mesmo projeto atende lojas reais:

- `/{loja}`: catálogo da loja, lido do banco.
- `/{loja}/painel`: painel com login por senha.
- `/{loja}/entrar`: tela de login.

### Variáveis de ambiente (Vercel, produção)

| Variável | O que é |
|---|---|
| `DATABASE_URL` | URL de conexão do projeto `catalogo` no Neon (a versão "pooled") |
| `SESSION_SECRET` | Texto aleatório de 64 caracteres: `openssl rand -hex 32` |
| `R2_ACCOUNT_ID` | ID da conta da Cloudflare |
| `R2_ACCESS_KEY_ID` e `R2_SECRET_ACCESS_KEY` | Token de API do R2 com permissão de leitura e escrita só no bucket `catalogo-fotos` |
| `R2_BUCKET` | `catalogo-fotos` |
| `R2_PUBLIC_URL` | `https://fotos.bmsoftwares.com.br` |

### Banco

O esquema está em `db/schema.sql` (pode rodar mais de uma vez).

### Criar uma loja ou trocar a senha

```bash
node scripts/criar-loja.mjs           # pergunta os dados e imprime o SQL da loja
node scripts/criar-loja.mjs --senha   # imprime o SQL que troca a senha
```

Cole o SQL no SQL Editor do Neon. Só o hash da senha vai para o banco.

### Desenvolvimento sem contas

Sem `DATABASE_URL`, o `npm run dev` usa um Postgres embutido na pasta `.pglite`, e as fotos ficam no próprio banco.
