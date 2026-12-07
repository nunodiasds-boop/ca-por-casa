-- Cá por Casa · Migração 2: tabelas de dados (secção 14 + ajustes 6–10)
-- Cada tabela passa por _preparar_tabela_do_agregado() → RLS por agregado.

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------
create type public.tipo_item as enum ('tarefa', 'conta', 'agendamento');
create type public.quem as enum ('nuno', 'rita', 'qualquer', 'ambos', 'alternar');
create type public.modo_data as enum ('fixa', 'depois_feita');
create type public.periodicidade as enum ('unica', 'semanal', 'mensal', 'trimestral', 'semestral', 'anual', 'personalizada');
create type public.origem_conclusao as enum ('app', 'nfc', 'debito_direto');
create type public.tipo_pausa as enum ('bebe', 'ferias');
create type public.seccao_compra as enum (
  'fruta', 'legumes', 'padaria', 'laticinios', 'talho_peixe', 'mercearia',
  'congelados', 'limpeza', 'higiene', 'bebe', 'outros'
);
create type public.valor_opiniao as enum ('repetir', 'talvez', 'nao');
create type public.faixa_bebe as enum ('0-3', '3-6', '6-9', '9-12');
create type public.tipo_bebe_registo as enum ('mamada', 'fralda', 'sono');
create type public.tipo_guardado as enum ('link', 'ideia', 'presente');
create type public.tipo_casa as enum ('garantia', 'contrato', 'manual', 'contacto', 'codigo');
create type public.tipo_nos as enum ('decisao', 'conversa', 'data_especial');
create type public.modelo_mala as enum ('base', 'bebe');

-- ---------------------------------------------------------------------------
-- item: tarefas, contas e agendamentos (secções 5 e 7.1–7.3)
-- ---------------------------------------------------------------------------
create table public.item (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_item not null,
  titulo text not null check (char_length(titulo) between 1 and 200),
  notas text,
  icone text,                              -- ajuste 6 (nome de ícone lucide)
  categoria text,                          -- ajuste 6
  etiquetas text[] not null default '{}',  -- ajuste 6 (ex.: 'bebe' nas consultas)
  quem public.quem not null default 'qualquer',
  proximo_quem public.chave_pessoa,        -- só com quem = 'alternar'
  essencial boolean not null default false,
  -- Recorrência: periodicidade para agrupar e por defeito; rrule (RFC 5545) com o detalhe.
  periodicidade public.periodicidade not null default 'unica',
  rrule text,
  modo public.modo_data not null default 'fixa',
  janela_dias smallint not null default 0 check (janela_dias in (0, 1, 2, 3, 7, 14)), -- ajuste/dúvida 11
  data_inicio date,                        -- ajuste 6 ("a partir de janeiro")
  proxima_data date,                       -- data do ciclo (âncora; adiar não mexe aqui)
  hora time,                               -- hora local de Lisboa
  duracao_min integer check (duracao_min > 0),
  adiado_para date,                        -- data efetiva deste ciclo quando adiado
  aparece_hoje boolean not null default true, -- ajuste 6
  local text,                              -- ajuste 6 (agendamentos)
  -- Contas: lembretes, nunca contabilidade.
  valor numeric(10, 2) check (valor >= 0),
  mb_entidade text check (mb_entidade ~ '^[0-9]{5}$'),
  mb_referencia text check (mb_referencia ~ '^[0-9]{9}$'),
  link_pagamento text,
  debito_direto boolean not null default false,
  foto_fatura_path text,                   -- ajuste 6
  -- Calendário
  para_calendario boolean not null default false,
  google_event_id text,
  calendar_id text,
  arquivado boolean not null default false,
  constraint item_alternar check ((quem = 'alternar') = (proximo_quem is not null)),
  constraint item_conta_campos check (
    tipo = 'conta' or (valor is null and mb_entidade is null and mb_referencia is null
                       and link_pagamento is null and debito_direto = false)
  ),
  constraint item_agendamento_data check (tipo <> 'agendamento' or proxima_data is not null),
  constraint item_recorrencia check ((periodicidade = 'unica') = (rrule is null))
);
select public._preparar_tabela_do_agregado('item');
create index item_proxima_idx on public.item (agregado_id, arquivado, proxima_data);

create table public.item_subpasso (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.item (id) on delete cascade,
  texto text not null,
  feito boolean not null default false,
  ordem integer not null default 0
);
select public._preparar_tabela_do_agregado('item_subpasso');
create index item_subpasso_item_idx on public.item_subpasso (item_id);

-- Histórico de conclusões. Sem contagens: serve "Última vez" e "Desfazer".
create table public.conclusao (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.item (id) on delete cascade,
  feita_por uuid references public.pessoa (id) on delete set null, -- null no débito direto (dúvida 16)
  feita_em timestamptz not null default now(),
  origem public.origem_conclusao not null default 'app',
  desfeita boolean not null default false,
  -- Ajuste 7: estado do item antes de tratar, para o Desfazer repor tudo.
  anterior_proxima_data date,
  anterior_adiado_para date,
  anterior_proximo_quem public.chave_pessoa
);
select public._preparar_tabela_do_agregado('conclusao');
create index conclusao_item_idx on public.conclusao (item_id, feita_em desc);

create table public.pausa (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_pausa not null,
  inicio date not null,
  fim date not null,
  ativa boolean not null default true,
  viagem_id uuid, -- preenchido nas pausas automáticas de férias (fk abaixo)
  check (fim >= inicio)
);
select public._preparar_tabela_do_agregado('pausa');

-- ---------------------------------------------------------------------------
-- Compras (7.2)
-- ---------------------------------------------------------------------------
create table public.receita (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  link text,
  fonte text,
  notas text,
  etiquetas text[] not null default '{}',
  foto_path text
);
select public._preparar_tabela_do_agregado('receita');

create table public.compra_item (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  seccao public.seccao_compra not null default 'outros',
  quantidade text,
  frequente boolean not null default false,
  riscado boolean not null default false,
  -- Itens frequentes ("despensa") ficam guardados; na_lista diz se estão na lista atual.
  na_lista boolean not null default true,
  origem_receita_id uuid references public.receita (id) on delete set null
);
select public._preparar_tabela_do_agregado('compra_item');

create table public.receita_ingrediente (
  id uuid primary key default gen_random_uuid(),
  receita_id uuid not null references public.receita (id) on delete cascade,
  texto text not null,
  ordem integer not null default 0
);
select public._preparar_tabela_do_agregado('receita_ingrediente');

create table public.receita_opiniao (
  id uuid primary key default gen_random_uuid(),
  receita_id uuid not null references public.receita (id) on delete cascade,
  pessoa_id uuid not null references public.pessoa (id) on delete cascade,
  valor public.valor_opiniao not null,
  unique (receita_id, pessoa_id)
);
select public._preparar_tabela_do_agregado('receita_opiniao');

-- ---------------------------------------------------------------------------
-- Bebé (7.5)
-- ---------------------------------------------------------------------------
create table public.bebe_atividade (
  id uuid primary key default gen_random_uuid(),
  faixa public.faixa_bebe not null,
  texto text not null,
  experimentada_em date,
  ordem integer not null default 0
);
select public._preparar_tabela_do_agregado('bebe_atividade');

create table public.bebe_marco (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  data date,
  nota text,
  foto_path text
);
select public._preparar_tabela_do_agregado('bebe_marco');

create table public.bebe_registo (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_bebe_registo not null,
  inicio timestamptz not null default now(),
  fim timestamptz,
  nota text,
  check (fim is null or fim >= inicio)
);
select public._preparar_tabela_do_agregado('bebe_registo');
create index bebe_registo_inicio_idx on public.bebe_registo (agregado_id, inicio desc);

-- Ajuste 8: boletim de vacinas como lista de verificação manual.
create table public.bebe_vacina (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  idade text,          -- ex.: "2 meses"
  feita_em date,
  ordem integer not null default 0
);
select public._preparar_tabela_do_agregado('bebe_vacina');

-- ---------------------------------------------------------------------------
-- Férias (7.6)
-- ---------------------------------------------------------------------------
create table public.viagem (
  id uuid primary key default gen_random_uuid(),
  destino text not null,
  inicio date not null,
  fim date not null,
  notas text,
  check (fim >= inicio)
);
select public._preparar_tabela_do_agregado('viagem');
alter table public.pausa
  add constraint pausa_viagem_fkey foreign key (viagem_id) references public.viagem (id) on delete cascade;

create table public.viagem_mala (
  id uuid primary key default gen_random_uuid(),
  viagem_id uuid not null references public.viagem (id) on delete cascade,
  texto text not null,
  feito boolean not null default false,
  ordem integer not null default 0
);
select public._preparar_tabela_do_agregado('viagem_mala');

-- Ajuste 8: reservas e documentos de cada viagem.
create table public.viagem_reserva (
  id uuid primary key default gen_random_uuid(),
  viagem_id uuid not null references public.viagem (id) on delete cascade,
  texto text not null,
  link text,
  ficheiro_path text
);
select public._preparar_tabela_do_agregado('viagem_reserva');

-- Ajuste 8: modelos reutilizáveis da mala ("Base" e "Bebé").
create table public.mala_modelo_item (
  id uuid primary key default gen_random_uuid(),
  modelo public.modelo_mala not null,
  texto text not null,
  ordem integer not null default 0
);
select public._preparar_tabela_do_agregado('mala_modelo_item');

-- ---------------------------------------------------------------------------
-- Guardados, Casa, Nós (7.7–7.9)
-- ---------------------------------------------------------------------------
create table public.guardado (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_guardado not null,
  titulo text not null,
  url text,
  preview_json jsonb,
  etiquetas text[] not null default '{}',
  para_quem text
);
select public._preparar_tabela_do_agregado('guardado');

create table public.casa_registo (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_casa not null,
  titulo text not null,
  dados_json jsonb not null default '{}',
  fim_garantia date,
  ficheiro_path text
);
select public._preparar_tabela_do_agregado('casa_registo');

create table public.nos_registo (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_nos not null,
  texto text not null,
  data date,
  feito boolean not null default false,
  google_event_id text -- datas especiais: evento anual no «Casa» (dúvida 23)
);
select public._preparar_tabela_do_agregado('nos_registo');

-- ---------------------------------------------------------------------------
-- NFC (secção 11)
-- ---------------------------------------------------------------------------
create table public.nfc_tag (
  id uuid primary key default gen_random_uuid(),
  slug text not null check (slug ~ '^[a-z0-9-]{1,40}$'),
  item_id uuid not null references public.item (id) on delete cascade,
  sitio text
);
select public._preparar_tabela_do_agregado('nfc_tag');
create unique index nfc_tag_slug_unico on public.nfc_tag (agregado_id, slug);

create table public.nfc_token (
  id uuid primary key default gen_random_uuid(),
  pessoa_id uuid not null references public.pessoa (id) on delete cascade,
  hash text not null unique,
  revogado boolean not null default false
);
select public._preparar_tabela_pessoal('nfc_token', true);

-- ---------------------------------------------------------------------------
-- Google, push e preferências (pessoais)
-- ---------------------------------------------------------------------------
-- Só Edge Functions (service role): sem políticas → a app não lê nem escreve.
create table public.google_conta (
  id uuid primary key default gen_random_uuid(),
  pessoa_id uuid not null unique references public.pessoa (id) on delete cascade,
  refresh_token_cifrado text,
  calendar_id_pessoal text,
  casa_calendar_id text,
  sync_token text
);
select public._preparar_tabela_pessoal('google_conta', false);

create table public.push_subscricao (
  id uuid primary key default gen_random_uuid(),
  pessoa_id uuid not null references public.pessoa (id) on delete cascade,
  endpoint text not null unique,
  chaves jsonb not null
);
select public._preparar_tabela_pessoal('push_subscricao', true);

-- Ajuste 10: o filtro de pessoas fica no dispositivo (localStorage), não aqui.
create table public.preferencia (
  id uuid primary key default gen_random_uuid(),
  pessoa_id uuid not null unique references public.pessoa (id) on delete cascade,
  tema text not null default 'salvia'
    check (tema in ('salvia', 'oceano', 'terracota', 'lavanda', 'sol', 'grafite', 'rosa', 'noite')),
  modo text not null default 'auto' check (modo in ('claro', 'escuro', 'auto')),
  notificacoes_json jsonb not null default
    '{"resumo_dia": true, "contas_no_dia": true, "resumo_semana": true, "outro_tratou": false}',
  calendario_json jsonb not null default
    '{"agendamentos": true, "contas": true, "tarefas_com_dia": true, "tarefas_dia_a_dia": false, "ferias": true}'
);
select public._preparar_tabela_pessoal('preferencia', true);

-- Os helpers só servem para esta migração.
drop function public._preparar_tabela_do_agregado(text);
drop function public._preparar_tabela_pessoal(text, boolean);

-- ---------------------------------------------------------------------------
-- Realtime (secção 14)
-- ---------------------------------------------------------------------------
alter publication supabase_realtime
  add table public.item, public.conclusao, public.compra_item, public.receita_opiniao, public.bebe_registo;
