-- Cá por Casa · Migração 1: base (agregado, pessoas, funções de apoio)
-- Especificação, secção 14. RLS na mesma migração.

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------
create type public.chave_pessoa as enum ('nuno', 'rita');

-- ---------------------------------------------------------------------------
-- Funções comuns
-- ---------------------------------------------------------------------------
create or replace function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- agregado
-- ---------------------------------------------------------------------------
create table public.agregado (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  -- Ajuste 8: data de nascimento do bebé (prevista até nascer).
  bebe_nascimento date,
  bebe_nascido boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  criado_por uuid
);

-- ---------------------------------------------------------------------------
-- pessoa
-- ---------------------------------------------------------------------------
create table public.pessoa (
  id uuid primary key default gen_random_uuid(),
  agregado_id uuid not null references public.agregado (id) on delete cascade,
  user_id uuid unique references auth.users (id) on delete set null,
  -- Ajuste 9: liga os valores de item.quem ('nuno', 'rita') à pessoa.
  chave public.chave_pessoa not null,
  nome text not null,
  inicial text not null check (char_length(inicial) = 1),
  -- Papel da cor no tema: o Nuno usa 'acc', a Rita 'soft' (secção 12).
  cor text not null check (cor in ('acc', 'soft')),
  -- Lista de emails permitidos (ajuste 3). Só estes emails conseguem criar conta.
  email text not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  criado_por uuid,
  unique (agregado_id, chave)
);
create unique index pessoa_email_unico on public.pessoa (lower(email));

alter table public.agregado
  add constraint agregado_criado_por_fkey foreign key (criado_por) references public.pessoa (id) on delete set null;
alter table public.pessoa
  add constraint pessoa_criado_por_fkey foreign key (criado_por) references public.pessoa (id) on delete set null;

-- ---------------------------------------------------------------------------
-- Quem sou eu (usadas nas políticas RLS e como valor por defeito)
-- security definer para não entrar em recursão com o RLS de pessoa.
-- ---------------------------------------------------------------------------
create or replace function public.meu_agregado_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.agregado_id from public.pessoa p where p.user_id = auth.uid()
$$;

create or replace function public.minha_pessoa_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.id from public.pessoa p where p.user_id = auth.uid()
$$;

revoke execute on function public.meu_agregado_id() from public, anon;
revoke execute on function public.minha_pessoa_id() from public, anon;
grant execute on function public.meu_agregado_id() to authenticated, service_role;
grant execute on function public.minha_pessoa_id() to authenticated, service_role;

create trigger agregado_atualizado_em before update on public.agregado
  for each row execute function public.tocar_atualizado_em();
create trigger pessoa_atualizado_em before update on public.pessoa
  for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.agregado enable row level security;
alter table public.pessoa enable row level security;

create policy "agregado: ver o meu" on public.agregado
  for select to authenticated using (id = public.meu_agregado_id());
create policy "agregado: editar o meu" on public.agregado
  for update to authenticated
  using (id = public.meu_agregado_id()) with check (id = public.meu_agregado_id());

-- As pessoas são criadas por configurar_agregado(); na app só se leem e editam (nome).
create policy "pessoa: ver as do meu agregado" on public.pessoa
  for select to authenticated using (agregado_id = public.meu_agregado_id());
create policy "pessoa: editar a minha" on public.pessoa
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Colunas que a app não pode mudar.
revoke update on public.pessoa from authenticated;
grant update (nome) on public.pessoa to authenticated;
revoke update on public.agregado from authenticated;
grant update (nome, bebe_nascimento, bebe_nascido) on public.agregado to authenticated;

-- ---------------------------------------------------------------------------
-- Helper da migração: colunas comuns, triggers e RLS por agregado.
-- Todas as tabelas de dados têm id, agregado_id, criado_em, atualizado_em, criado_por.
-- ---------------------------------------------------------------------------
create or replace function public._preparar_tabela_do_agregado(tabela text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  execute format($f$
    alter table public.%1$I
      add column agregado_id uuid not null default public.meu_agregado_id()
        references public.agregado (id) on delete cascade,
      add column criado_em timestamptz not null default now(),
      add column atualizado_em timestamptz not null default now(),
      add column criado_por uuid default public.minha_pessoa_id()
        references public.pessoa (id) on delete set null;
    create index %1$s_agregado_idx on public.%1$I (agregado_id);
    create trigger %1$s_atualizado_em before update on public.%1$I
      for each row execute function public.tocar_atualizado_em();
    alter table public.%1$I enable row level security;
    create policy "%1$s: ver" on public.%1$I for select to authenticated
      using (agregado_id = public.meu_agregado_id());
    create policy "%1$s: criar" on public.%1$I for insert to authenticated
      with check (agregado_id = public.meu_agregado_id());
    create policy "%1$s: editar" on public.%1$I for update to authenticated
      using (agregado_id = public.meu_agregado_id())
      with check (agregado_id = public.meu_agregado_id());
    create policy "%1$s: apagar" on public.%1$I for delete to authenticated
      using (agregado_id = public.meu_agregado_id());
  $f$, tabela);
end;
$$;

-- Tabelas pessoais (secção 14): cada pessoa só vê e mexe nas suas.
create or replace function public._preparar_tabela_pessoal(tabela text, com_politicas boolean)
returns void
language plpgsql
set search_path = ''
as $$
begin
  execute format($f$
    alter table public.%1$I
      add column agregado_id uuid not null default public.meu_agregado_id()
        references public.agregado (id) on delete cascade,
      add column criado_em timestamptz not null default now(),
      add column atualizado_em timestamptz not null default now(),
      add column criado_por uuid default public.minha_pessoa_id()
        references public.pessoa (id) on delete set null;
    create trigger %1$s_atualizado_em before update on public.%1$I
      for each row execute function public.tocar_atualizado_em();
    alter table public.%1$I enable row level security;
  $f$, tabela);
  if com_politicas then
    execute format($f$
      create policy "%1$s: só as minhas" on public.%1$I for all to authenticated
        using (pessoa_id = public.minha_pessoa_id())
        with check (pessoa_id = public.minha_pessoa_id()
                    and agregado_id = public.meu_agregado_id());
    $f$, tabela);
  end if;
end;
$$;
