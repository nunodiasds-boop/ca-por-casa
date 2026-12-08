-- Cá por Casa · Migração 8 (Dia 7): cópia de segurança e limpeza das fotografias órfãs.
-- Secção 15: a GitHub Action diária regista aqui cada cópia; Definições mostra a última.
-- Pendente do Dia 5: fotos de faturas trocadas ou de contas apagadas ficavam no bucket.

-- ---------------------------------------------------------------------------
-- Registo das cópias (escrito só pela GitHub Action, com a service role).
-- ---------------------------------------------------------------------------
create type public.tipo_copia as enum ('base', 'fotos');

create table public.copia_seguranca (
  id uuid primary key default gen_random_uuid(),
  agregado_id uuid not null references public.agregado (id) on delete cascade,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  criado_por uuid references public.pessoa (id) on delete set null,
  tipo public.tipo_copia not null,
  feita_em timestamptz not null default now(),
  execucao_url text
);

create index copia_seguranca_ultima_idx on public.copia_seguranca (agregado_id, tipo, feita_em desc);
create trigger copia_seguranca_atualizado_em before update on public.copia_seguranca
  for each row execute function public.tocar_atualizado_em();

alter table public.copia_seguranca enable row level security;

-- A app só lê as do seu agregado; não há políticas de escrita (só a service role escreve).
create policy "copia_seguranca: ver" on public.copia_seguranca
  for select to authenticated using (agregado_id = public.meu_agregado_id());
revoke insert, update, delete on public.copia_seguranca from authenticated, anon;

-- Chamada no fim do workflow: uma linha por agregado (a cópia é da base inteira).
create or replace function public.registar_copia_seguranca(p_tipo public.tipo_copia, p_url text default null)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.copia_seguranca (agregado_id, tipo, execucao_url)
  select a.id, p_tipo, p_url from public.agregado a;
  -- Guarda só os últimos 90 registos de cada tipo (a lista não cresce para sempre).
  delete from public.copia_seguranca c
  where c.id in (
    select id from (
      select id, row_number() over (partition by agregado_id, tipo order by feita_em desc) n
      from public.copia_seguranca
    ) r where r.n > 90
  );
$$;

revoke execute on function public.registar_copia_seguranca(public.tipo_copia, text) from public, anon, authenticated;
grant execute on function public.registar_copia_seguranca(public.tipo_copia, text) to service_role;

-- ---------------------------------------------------------------------------
-- Fotografias órfãs: objetos do bucket "fotos" que nenhuma linha usa.
-- Cada fotografia tem duas versões (uuid.webp e uuid.min.webp); a coluna guarda a grande.
-- Só entram as que têm mais de `idade`, para não apanhar uma fotografia enviada num
-- formulário que ainda não foi gravado.
-- Ao acrescentar uma coluna com caminho de fotografia, junta-a a `usadas`.
-- ---------------------------------------------------------------------------
create or replace function public.fotos_orfas(idade interval default interval '7 days')
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  with usadas as (
    select foto_fatura_path as caminho from public.item where foto_fatura_path is not null
    union select foto_path from public.receita where foto_path is not null
    union select foto_path from public.bebe_marco where foto_path is not null
    union select ficheiro_path from public.casa_registo where ficheiro_path is not null
    union select ficheiro_path from public.viagem_reserva where ficheiro_path is not null
  )
  select o.name
  from storage.objects o
  where o.bucket_id = 'fotos'
    and o.created_at < now() - idade
    and regexp_replace(o.name, '\.min\.webp$', '.webp') not in (select caminho from usadas)
  order by o.name
$$;

revoke execute on function public.fotos_orfas(interval) from public, anon, authenticated;
grant execute on function public.fotos_orfas(interval) to service_role;
