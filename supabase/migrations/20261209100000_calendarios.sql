-- Dia 4 — Calendários Google (secção 8).
--
-- Fluxo:
--   item muda → gatilho põe o pedido em calendario_fila → pg_net acorda a Edge Function
--   calendario-sync, que escreve no calendário de destino (Nuno / Rita / «Casa»).
--   pg_cron, a cada 15 min, acorda a mesma função para ler o «Casa» (syncToken) e
--   repetir o que tenha falhado.
--
-- A função é acordada com o URL do projeto e uma chave interna guardados no Vault
-- (nomes 'projeto_url' e 'chave_interna'). Sem eles (ex.: base local), nada é chamado
-- e os pedidos ficam na fila.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

-- ---------------------------------------------------------------------------
-- Interruptores do que vai para o calendário (secção 7.3), iguais para os dois,
-- e o interruptor do «Casa».
-- ---------------------------------------------------------------------------
alter table public.agregado
  add column calendario_json jsonb not null default
    '{"casa": true, "agendamentos": true, "contas": true, "tarefas_com_dia": true, "tarefas_dia_a_dia": false, "ferias": true}';
grant update (calendario_json) on public.agregado to authenticated;

-- ---------------------------------------------------------------------------
-- google_conta: só as Edge Functions leem e escrevem (sem políticas RLS).
-- A app vê o estado pela função estado_calendarios(), sem tokens.
-- ---------------------------------------------------------------------------
alter table public.google_conta
  add column email text,
  add column erro text,
  add column ultima_sync timestamptz;

-- ---------------------------------------------------------------------------
-- Fila de escrita no Google. Só a service role (sem políticas RLS).
-- ---------------------------------------------------------------------------
create table public.calendario_fila (
  id bigint generated always as identity primary key,
  agregado_id uuid not null references public.agregado (id) on delete cascade,
  item_id uuid not null,
  op text not null check (op in ('atualizar', 'apagar')),
  -- Para 'apagar': onde estava o evento (o item já não existe).
  google_event_id text,
  calendar_id text,
  tentativas smallint not null default 0,
  erro text,
  criado_em timestamptz not null default now()
);
create index calendario_fila_agregado_idx on public.calendario_fila (agregado_id, id);
alter table public.calendario_fila enable row level security;
revoke all on public.calendario_fila from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Acordar a Edge Function (pg_net). Os pedidos só saem depois do commit.
-- ---------------------------------------------------------------------------
create or replace function public.acordar_calendario(p_acao text default 'fila')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_chave text;
begin
  if p_acao not in ('fila', 'sync') then
    raise exception 'acao_invalida' using errcode = '22023';
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'projeto_url';
  select decrypted_secret into v_chave from vault.decrypted_secrets where name = 'chave_interna';
  if v_url is null or v_chave is null then
    return;
  end if;
  perform net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/calendario-sync',
    body := jsonb_build_object('acao', p_acao),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_chave
    ),
    timeout_milliseconds := 10000
  );
end;
$$;
revoke execute on function public.acordar_calendario(text) from public, anon, authenticated;
grant execute on function public.acordar_calendario(text) to service_role;

-- ---------------------------------------------------------------------------
-- Gatilho em item. Não reage:
--   - às alterações feitas pela sincronização do «Casa» (cpc.origem = 'google'), para não
--     devolver ao Google o que veio de lá;
--   - quando só mudam google_event_id / calendar_id / atualizado_em (a função a registar
--     o evento criado).
-- ---------------------------------------------------------------------------
create or replace function public.item_para_calendario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(current_setting('cpc.origem', true), '') = 'google' then
    return null;
  end if;

  if tg_op = 'DELETE' then
    if old.google_event_id is not null then
      insert into public.calendario_fila (agregado_id, item_id, op, google_event_id, calendar_id)
      values (old.agregado_id, old.id, 'apagar', old.google_event_id, old.calendar_id);
      perform public.acordar_calendario('fila');
    end if;
    return null;
  end if;

  if tg_op = 'UPDATE'
     and (to_jsonb(new) - array['google_event_id', 'calendar_id', 'atualizado_em'])
       = (to_jsonb(old) - array['google_event_id', 'calendar_id', 'atualizado_em']) then
    return null;
  end if;

  insert into public.calendario_fila (agregado_id, item_id, op)
  values (new.agregado_id, new.id, 'atualizar');
  perform public.acordar_calendario('fila');
  return null;
end;
$$;

create trigger item_para_calendario
  after insert or update or delete on public.item
  for each row execute function public.item_para_calendario();

-- ---------------------------------------------------------------------------
-- Reavaliar todos os itens (depois de ligar uma conta ou mudar um interruptor).
-- ---------------------------------------------------------------------------
create or replace function public._calendario_reavaliar(p_agregado_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.calendario_fila (agregado_id, item_id, op)
  select i.agregado_id, i.id, 'atualizar'
    from public.item i
   where i.agregado_id = p_agregado_id
     and (i.google_event_id is not null or (not i.arquivado and i.proxima_data is not null));
  perform public.acordar_calendario('fila');
end;
$$;
revoke execute on function public._calendario_reavaliar(uuid) from public, anon, authenticated;
grant execute on function public._calendario_reavaliar(uuid) to service_role;

create or replace function public.agregado_interruptores_mudaram()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.calendario_json is distinct from old.calendario_json then
    perform public._calendario_reavaliar(new.id);
  end if;
  return null;
end;
$$;

create trigger agregado_interruptores_calendario
  after update of calendario_json on public.agregado
  for each row execute function public.agregado_interruptores_mudaram();

-- ---------------------------------------------------------------------------
-- Para a app: estado das ligações (sem tokens) e "Atualizar agora".
-- ---------------------------------------------------------------------------
create or replace function public.estado_calendarios()
returns table (
  chave public.chave_pessoa,
  ligado boolean,
  email text,
  erro text,
  casa boolean,
  ultima_sync timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.chave,
         g.refresh_token_cifrado is not null,
         g.email,
         g.erro,
         g.casa_calendar_id is not null,
         g.ultima_sync
    from public.pessoa p
    left join public.google_conta g on g.pessoa_id = p.id
   where p.agregado_id = public.meu_agregado_id()
   order by p.chave
$$;
revoke execute on function public.estado_calendarios() from public, anon;
grant execute on function public.estado_calendarios() to authenticated;

create or replace function public.pedir_sincronizacao()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.meu_agregado_id() is null then
    raise exception 'sem_agregado' using errcode = '42501';
  end if;
  perform public.acordar_calendario('sync');
end;
$$;
revoke execute on function public.pedir_sincronizacao() from public, anon;
grant execute on function public.pedir_sincronizacao() to authenticated;

-- ---------------------------------------------------------------------------
-- Para a Edge Function: tirar pedidos da fila (dois pedidos ao mesmo tempo não apanham
-- as mesmas linhas) e aplicar os eventos do «Casa» sem eco.
-- ---------------------------------------------------------------------------
create or replace function public.calendario_reclamar(p_limite integer default 100)
returns setof public.calendario_fila
language sql
security definer
set search_path = ''
as $$
  delete from public.calendario_fila f
   where f.id in (
     select id from public.calendario_fila order by id limit p_limite for update skip locked
   )
  returning f.*
$$;
revoke execute on function public.calendario_reclamar(integer) from public, anon, authenticated;
grant execute on function public.calendario_reclamar(integer) to service_role;

-- p_alteracoes: [{ "acao": "criar" | "atualizar" | "apagar", "item_id"?, "google_event_id"?,
--                  "calendar_id"?, "titulo"?, "notas"?, "local"?, "proxima_data"?, "hora"?,
--                  "duracao_min"? }]
create or replace function public.calendario_aplicar(p_agregado_id uuid, p_alteracoes jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  a jsonb;
begin
  perform set_config('cpc.origem', 'google', true);
  for a in select * from jsonb_array_elements(p_alteracoes) loop
    case a ->> 'acao'
      when 'criar' then
        insert into public.item (
          agregado_id, criado_por, tipo, quem, titulo, notas, local, proxima_data, hora,
          duracao_min, para_calendario, aparece_hoje, google_event_id, calendar_id
        ) values (
          p_agregado_id, null, 'agendamento', 'ambos', a ->> 'titulo', a ->> 'notas',
          a ->> 'local', (a ->> 'proxima_data')::date, (a ->> 'hora')::time,
          (a ->> 'duracao_min')::integer, true, true, a ->> 'google_event_id', a ->> 'calendar_id'
        );
      when 'atualizar' then
        update public.item
           set titulo = a ->> 'titulo',
               notas = a ->> 'notas',
               local = a ->> 'local',
               proxima_data = (a ->> 'proxima_data')::date,
               hora = (a ->> 'hora')::time,
               duracao_min = (a ->> 'duracao_min')::integer
         where id = (a ->> 'item_id')::uuid and agregado_id = p_agregado_id
           and tipo = 'agendamento';
      when 'apagar' then
        delete from public.item
         where id = (a ->> 'item_id')::uuid and agregado_id = p_agregado_id
           and tipo = 'agendamento';
      else
        raise exception 'acao_invalida: %', a ->> 'acao' using errcode = '22023';
    end case;
  end loop;
  perform set_config('cpc.origem', '', true);
end;
$$;
revoke execute on function public.calendario_aplicar(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.calendario_aplicar(uuid, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- Sincronização do «Casa» a cada 15 minutos (secção 8).
-- ---------------------------------------------------------------------------
select cron.schedule(
  'calendario-sync',
  '*/15 * * * *',
  $$select public.acordar_calendario('sync')$$
);
