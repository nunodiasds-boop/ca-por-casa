# Cá por Casa

PWA privada do Nuno e da Rita para gerir a casa e a família. A especificação (fonte de verdade) está
fora do repositório: `02-especificacao-ca-por-casa.md`.

## Requisitos

- Node 24 LTS e pnpm (`corepack enable`)
- Docker (OrbStack ou Docker Desktop) para o Supabase local
- Supabase CLI (vem como dependência: `pnpm exec supabase …`)

## Arrancar no Mac

Os comandos não levam comentários, para poderem ser colados no zsh.

```bash
pnpm install
cp .env.example .env.local
cp supabase/seed.local.sql.example supabase/seed.local.sql
pnpm exec supabase start
pnpm db:reset
pnpm dev
```

1. No `.env.local`, põe em `VITE_SUPABASE_ANON_KEY` a Publishable key que o `supabase start` mostra.
2. No `supabase/seed.local.sql`, põe os emails verdadeiros. Este ficheiro fica fora do git.
3. Abre http://127.0.0.1:5173 e carrega em **Primeira vez? Criar conta**.

## Acesso

- O login é com email e palavra-passe. O Google entra no Dia 4, só para os calendários.
- Só conseguem criar conta os emails que estão na tabela `pessoa` (hook `before_user_created`).
- Para criar ou mudar as pessoas, usa `select public.configurar_agregado('Cá por Casa', '<email nuno>', '<email rita>', date '2027-01-20');`. Na cloud corre-se no SQL Editor; o ficheiro `supabase/producao.sql.example` tem o modelo.
- Na cloud, a opção "Confirm email" está desligada, porque o hook já limita quem entra.

## Calendários Google (Dia 4)

- Cada pessoa liga a sua conta em **Agenda › Calendários**. O refresh token fica cifrado
  (AES-GCM) em `google_conta`, que a app não consegue ler (RLS sem políticas).
- Regra de destino: Nuno → Google do Nuno; Rita → Google da Rita; o resto → «Casa».
- Um gatilho em `item` põe o pedido em `calendario_fila` e acorda a Edge Function
  `calendario-sync` (pg_net). O pg_cron acorda-a a cada 15 min para ler o «Casa» (syncToken).
- Sem os segredos `projeto_url` e `chave_interna` no Vault (ex.: base local), os pedidos ficam
  na fila e nada sai para a Google.
- Funções locais: `cp supabase/functions/.env.example supabase/functions/.env` e
  `pnpm exec supabase functions serve`.

## Fotografias, receitas e bebé (Dia 5)

- As fotografias são reduzidas no telemóvel (1600 px e miniatura de 400 px, WebP 0,8) e só essas
  vão para o bucket privado `fotos` (`agregado_id/modulo/uuid.webp` e `uuid.min.webp`). O
  original nunca sai do telemóvel. No Safari, que não gera WebP no canvas, o codificador
  `@jsquash/webp` (WASM) só é descarregado na primeira fotografia.
- Cada pessoa só grava a sua opinião numa receita (RLS). "Ingredientes para as compras" põe-nos
  na lista com `origem_receita_id` e aparecem em "Receitas · nome".
- Bebé: as consultas são agendamentos com a etiqueta `bebe` (interruptor "Consulta do bebé" no
  formulário). Registar o marco "Nasceu" grava a data verdadeira em `agregado.bebe_nascimento`.
  No modo noite só pode haver uma mamada e um sono a contar de cada vez (índice único).

## Férias, Guardados, Casa, Nós, notificações e NFC (Dia 6)

- **Modo férias automático** (`agregado.ferias_automatico`): um gatilho em `viagem` cria uma pausa
  `ferias` por viagem; desligar apaga-as. Com o interruptor Férias da Agenda, cada viagem vai para o
  «Casa» como evento de dia inteiro; as datas especiais de Nós vão todos os anos (`calendario_fila.tabela`).
- **Edge Functions novas:** `notificacoes` (pg_cron no minuto 1 de cada hora: débitos diretos às
  06:00, resumo do dia e contas às 08:00, resumo da semana ao domingo às 21:00, hora de Lisboa;
  gatilho em `conclusao` para "o outro tratou"), `nfc` (token pessoal, 10 min entre leituras) e
  `preview-link` (título e imagem dos links).
- **Mesmo código na app e no servidor:** `src/core/servidor.ts` (motor de datas, textos das
  notificações, NFC, pré-visualização) é empacotado em `supabase/functions/_shared/nucleo.gen.js`
  com `pnpm nucleo:deno`. O teste `nucleo.test.ts` falha se o ficheiro gerado ficar desatualizado.
- **Web Push** sem dependências (`_shared/webpush.ts`, VAPID + aes128gcm com WebCrypto). Chaves com
  `pnpm vapid`: a pública em `VITE_VAPID_PUBLIC_KEY` e `VAPID_PUBLIC_KEY`, a privada só em
  `VAPID_PRIVATE_KEY` (segredos das funções). O service worker importa `public/push-sw.js`.
- **Partilhar para a app:** `share_target` no manifest → `/partilhar` (Guardados ou Receita).
- **NFC:** ver «Funcionalidades opcionais após rollout».

## Funcionalidades opcionais após rollout

Código feito e testado, mas escondido na app (`src/core/funcionalidades.ts`). Para ligar: muda a
opção para `true` e faz deploy.

- **Autocolantes NFC** (`OPCIONAIS.nfc`): `/t/:slug` (link no autocolante), `POST /functions/v1/nfc`
  (Atalhos), secção Definições › Autocolantes NFC com o passo a passo, etiqueta «NFC» e
  autocolantes no detalhe da tarefa. As tabelas (`nfc_tag`, `nfc_token`, `nfc_leitura`) e a Edge
  Function `nfc` ficam criadas; sem token gerado, o endpoint responde sempre «token inválido».

## Cópia de segurança (Dia 7)

- `.github/workflows/copia-seguranca.yml`: todos os dias às 03:00 de Lisboa, `supabase db dump`
  (papéis, esquema, dados) num artefacto privado de 30 dias; ao domingo copia também o bucket
  `fotos` e depois apaga as fotografias órfãs com mais de 7 dias (`public.fotos_orfas()`).
  Segredos do repositório: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`
  (Session pooler).
- Edge Function `backup-export` ("Fazer agora" em Definições): segredos `GITHUB_TOKEN_COPIA`
  (token fine-grained, Actions: Read and write) e `GITHUB_REPOSITORIO`.
- Exportar JSON/CSV é feito no telemóvel, com o RLS: só sai o agregado de quem exporta.
- `supabase/tarefas-reais.sql.example`: modelo para carregar as tarefas e contas reais na cloud.

## Testes de ponta a ponta

Com o Supabase local a correr (`pnpm exec supabase start`), `pnpm e2e` faz o build, cria a conta do
Nuno com a secret key local e corre os 3 fluxos (tratar, escrita livre, compras sem rede) e a
revisão de acessibilidade (axe e alvos de 44 px) nos 8 temas.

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
| `pnpm exec supabase functions deploy`          | publica as Edge Functions no Supabase cloud    |
| `pnpm nucleo:deno`                             | regenera o núcleo partilhado com as funções    |
| `pnpm vapid`                                   | gera as chaves VAPID das notificações          |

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
