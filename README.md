# Cá por Casa

PWA privada do Nuno e da Rita para gerir a casa e a família. A especificação (fonte de verdade) está
fora do repositório: `02-especificacao-ca-por-casa.md`.

## Requisitos

- Node 24 LTS e pnpm (`corepack enable`)
- Docker (OrbStack ou Docker Desktop) para o Supabase local
- Supabase CLI (vem como dependência: `pnpm exec supabase …`)

## Arrancar no Mac

```bash
pnpm install
cp .env.example .env.local                     # e preenche (ver abaixo)
cp supabase/seed.local.sql.example supabase/seed.local.sql   # emails verdadeiros
export SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=…  # Google Cloud › Credentials
export SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=…
pnpm exec supabase start                       # mostra a URL e a anon/publishable key
pnpm db:reset                                  # migrações + seed
pnpm dev                                       # http://127.0.0.1:5173
```

## Comandos

| Comando                                        | O que faz                                      |
| ---------------------------------------------- | ---------------------------------------------- |
| `pnpm dev`                                     | servidor de desenvolvimento                    |
| `pnpm test`                                    | testes (Vitest)                                |
| `pnpm lint` / `pnpm typecheck` / `pnpm format` | qualidade                                      |
| `pnpm build && pnpm preview`                   | build de produção com service worker           |
| `pnpm db:reset`                                | recria a base local (migrações + seed)         |
| `pnpm db:tipos`                                | regenera `src/core/supabase/database.types.ts` |
| `pnpm exec supabase db push --remote`          | aplica as migrações no Supabase cloud          |

## Estrutura

```
src/app          rotas, layout, barra inferior, botão +
src/features     um diretório por módulo (hoje, tarefas, compras, …)
src/core         recorrencia, parser, tema, supabase, offline, pessoas
src/components   UI partilhada (Avatar, FiltroPessoas, Pagina, ui/ do shadcn)
supabase/        migrations (com RLS), seed.sql, functions
```

## Regras

Sem contagens, rankings ou gráficos de quem fez o quê. Sem totais, saldos ou acertos de dinheiro.
Português de Portugal, Europe/Lisbon, semana à segunda. Alvos ≥ 44 px, contraste ≥ 4,5:1, sem emojis.

## Problemas conhecidos

- `supabase start` falha com `manifest unknown` numa imagem (ex.: `postgrest:v17.1`): depois do
  `supabase link`, o CLI tenta usar localmente as versões do projeto cloud, guardadas em
  `supabase/.temp/*-version`, e algumas não estão publicadas. Apaga o ficheiro da imagem que falha
  (ex.: `rm supabase/.temp/rest-version`) e volta a correr `supabase start`.
