-- Cá por Casa · Migração 7 (Dia 6): férias, guardados, casa, nós, notificações, NFC e débito direto.
-- As tabelas de dados já existem desde a migração 2 (RLS por agregado). Aqui junta-se:
--   - Modo férias automático (pausas criadas pelas viagens);
--   - viagens e datas especiais no «Casa» (fila do calendário alargada);
--   - tratar no servidor (NFC e débito direto) com a pessoa certa;
--   - leituras NFC (10 minutos) e um token por pessoa;
--   - registo das notificações enviadas (para não repetir) e pg_cron de hora a hora.

-- ---------------------------------------------------------------------------
-- Acordar uma Edge Function (pg_net). Generaliza acordar_calendario() do Dia 4.
-- Sem os segredos 'projeto_url' e 'chave_interna' no Vault (ex.: base local), não faz nada.
-- ---------------------------------------------------------------------------
create or replace function public.acordar_funcao(p_funcao text, p_corpo jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_chave text;
begin
  if p_funcao not in ('calendario-sync', 'notificacoes') then
    raise exception 'funcao_invalida' using errcode = '22023';
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'projeto_url';
  select decrypted_secret into v_chave from vault.decrypted_secrets where name = 'chave_interna';
  if v_url is null or v_chave is null then
    return;
  end if;
  perform net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/' || p_funcao,
    body := p_corpo,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_chave
    ),
    timeout_milliseconds := 10000
  );
end;
$$;
revoke execute on function public.acordar_funcao(text, jsonb) from public, anon, authenticated;
grant execute on function public.acordar_funcao(text, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- Modo férias automático (secção 5.3): cada viagem pausa as tarefas não essenciais
-- entre as datas da viagem. Desligado por defeito ("se ligado").
-- ---------------------------------------------------------------------------
alter table public.agregado add column ferias_automatico boolean not null default false;
grant update (ferias_automatico) on public.agregado to authenticated;

create unique index pausa_uma_por_viagem on public.pausa (viagem_id) where viagem_id is not null;

create or replace function public._ferias_acertar_pausa(p_viagem public.viagem)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.agregado a where a.id = p_viagem.agregado_id and a.ferias_automatico
  ) then
    return;
  end if;
  insert into public.pausa (agregado_id, criado_por, tipo, inicio, fim, ativa, viagem_id)
  values (p_viagem.agregado_id, p_viagem.criado_por, 'ferias', p_viagem.inicio, p_viagem.fim, true,
          p_viagem.id)
  on conflict (viagem_id) where viagem_id is not null
  do update set inicio = excluded.inicio, fim = excluded.fim, ativa = true;
end;
$$;
revoke execute on function public._ferias_acertar_pausa(public.viagem) from public, anon, authenticated;

create or replace function public.viagem_pausa()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Ao apagar a viagem, a pausa sai pela chave estrangeira (on delete cascade).
  if tg_op = 'INSERT' or new.inicio is distinct from old.inicio or new.fim is distinct from old.fim then
    perform public._ferias_acertar_pausa(new);
  end if;
  return null;
end;
$$;

create trigger viagem_pausa after insert or update on public.viagem
  for each row execute function public.viagem_pausa();

create or replace function public.agregado_ferias_automatico()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.viagem;
begin
  if new.ferias_automatico is not distinct from old.ferias_automatico then
    return null;
  end if;
  if new.ferias_automatico then
    -- Só as viagens que ainda não acabaram.
    for v in
      select * from public.viagem
       where agregado_id = new.id and fim >= (now() at time zone 'Europe/Lisbon')::date
    loop
      perform public._ferias_acertar_pausa(v);
    end loop;
  else
    delete from public.pausa where agregado_id = new.id and viagem_id is not null;
  end if;
  return null;
end;
$$;

create trigger agregado_ferias_automatico after update of ferias_automatico on public.agregado
  for each row execute function public.agregado_ferias_automatico();

-- Mesmo agregado entre a viagem e as suas linhas (mala, reservas).
create or replace function public.viagem_do_meu_agregado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.viagem v where v.id = new.viagem_id and v.agregado_id = new.agregado_id
  ) then
    raise exception 'Viagem de outro agregado';
  end if;
  return new;
end;
$$;
create trigger viagem_mala_mesmo_agregado before insert or update on public.viagem_mala
  for each row execute function public.viagem_do_meu_agregado();
create trigger viagem_reserva_mesmo_agregado before insert or update on public.viagem_reserva
  for each row execute function public.viagem_do_meu_agregado();

create index viagem_mala_viagem_idx on public.viagem_mala (viagem_id);
create index viagem_reserva_viagem_idx on public.viagem_reserva (viagem_id);

-- ---------------------------------------------------------------------------
-- Calendário (secções 7.3 e 7.9): viagens (interruptor "Férias") e datas especiais
-- (todos os anos) vão para o «Casa». A fila passa a dizer de que tabela é o pedido.
-- ---------------------------------------------------------------------------
alter table public.viagem add column google_event_id text, add column calendar_id text;
alter table public.nos_registo add column calendar_id text;

alter table public.calendario_fila
  add column tabela text not null default 'item'
    check (tabela in ('item', 'viagem', 'nos_registo'));

create or replace function public.registo_para_calendario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.google_event_id is not null then
      insert into public.calendario_fila (agregado_id, item_id, op, google_event_id, calendar_id, tabela)
      values (old.agregado_id, old.id, 'apagar', old.google_event_id, old.calendar_id, tg_table_name);
      perform public.acordar_funcao('calendario-sync', '{"acao": "fila"}');
    end if;
    return null;
  end if;

  if tg_op = 'UPDATE'
     and (to_jsonb(new) - array['google_event_id', 'calendar_id', 'atualizado_em'])
       = (to_jsonb(old) - array['google_event_id', 'calendar_id', 'atualizado_em']) then
    return null;
  end if;

  -- Nós: só as datas especiais vão (ou as que já lá estavam, para as tirar).
  if tg_table_name = 'nos_registo'
     and (to_jsonb(new) ->> 'tipo') <> 'data_especial' and new.google_event_id is null then
    return null;
  end if;

  insert into public.calendario_fila (agregado_id, item_id, op, tabela)
  values (new.agregado_id, new.id, 'atualizar', tg_table_name);
  perform public.acordar_funcao('calendario-sync', '{"acao": "fila"}');
  return null;
end;
$$;

create trigger viagem_para_calendario
  after insert or update or delete on public.viagem
  for each row execute function public.registo_para_calendario();
create trigger nos_registo_para_calendario
  after insert or update or delete on public.nos_registo
  for each row execute function public.registo_para_calendario();

-- Reavaliar também viagens e datas especiais (ao ligar uma conta ou mudar um interruptor).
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
  insert into public.calendario_fila (agregado_id, item_id, op, tabela)
  select v.agregado_id, v.id, 'atualizar', 'viagem'
    from public.viagem v
   where v.agregado_id = p_agregado_id;
  insert into public.calendario_fila (agregado_id, item_id, op, tabela)
  select n.agregado_id, n.id, 'atualizar', 'nos_registo'
    from public.nos_registo n
   where n.agregado_id = p_agregado_id
     and (n.tipo = 'data_especial' or n.google_event_id is not null);
  perform public.acordar_funcao('calendario-sync', '{"acao": "fila"}');
end;
$$;

-- ---------------------------------------------------------------------------
-- Tratar no servidor (NFC e débito direto). Igual a tratar_item(), mas com a pessoa
-- explícita (a Edge Function não tem sessão). Só a service role.
-- ---------------------------------------------------------------------------
create or replace function public.tratar_item_servidor(
  p_item_id uuid,
  p_esperado_proxima_data date,
  p_esperado_adiado_para date,
  p_nova_proxima_data date,
  p_novo_proximo_quem public.chave_pessoa,
  p_origem public.origem_conclusao,
  p_pessoa_id uuid
)
returns public.conclusao
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item public.item;
  v_conclusao public.conclusao;
begin
  if p_origem = 'app' then
    raise exception 'origem_invalida' using errcode = '22023';
  end if;
  select * into v_item from public.item where id = p_item_id for update;
  if not found then
    raise exception 'item_nao_encontrado' using errcode = 'P0002';
  end if;
  if v_item.proxima_data is distinct from p_esperado_proxima_data
     or v_item.adiado_para is distinct from p_esperado_adiado_para then
    raise exception 'item_alterado' using errcode = 'P0001';
  end if;
  if v_item.proxima_data is null then
    raise exception 'item_ja_concluido' using errcode = 'P0001';
  end if;
  if p_origem = 'debito_direto' and not (v_item.tipo = 'conta' and v_item.debito_direto) then
    raise exception 'sem_debito_direto' using errcode = 'P0001';
  end if;
  if p_origem = 'nfc' and not exists (
    select 1 from public.pessoa p where p.id = p_pessoa_id and p.agregado_id = v_item.agregado_id
  ) then
    raise exception 'pessoa_de_outro_agregado' using errcode = '42501';
  end if;

  insert into public.conclusao (
    item_id, agregado_id, criado_por, feita_por, origem,
    anterior_proxima_data, anterior_adiado_para, anterior_proximo_quem
  )
  values (
    v_item.id, v_item.agregado_id,
    case when p_origem = 'debito_direto' then null else p_pessoa_id end,
    case when p_origem = 'debito_direto' then null else p_pessoa_id end,
    p_origem,
    v_item.proxima_data, v_item.adiado_para, v_item.proximo_quem
  )
  returning * into v_conclusao;

  update public.item
     set proxima_data = p_nova_proxima_data,
         adiado_para = null,
         proximo_quem = p_novo_proximo_quem
   where id = v_item.id;

  return v_conclusao;
end;
$$;
revoke execute on function public.tratar_item_servidor(uuid, date, date, date, public.chave_pessoa, public.origem_conclusao, uuid)
  from public, anon, authenticated;
grant execute on function public.tratar_item_servidor(uuid, date, date, date, public.chave_pessoa, public.origem_conclusao, uuid)
  to service_role;

-- ---------------------------------------------------------------------------
-- NFC (secção 11): um token ativo por pessoa; leituras para ignorar repetições (10 min).
-- ---------------------------------------------------------------------------
create unique index nfc_token_um_ativo on public.nfc_token (pessoa_id) where not revogado;
-- A app só cria e revoga (não muda o hash).
revoke update on public.nfc_token from authenticated;
grant update (revogado) on public.nfc_token to authenticated;

create table public.nfc_leitura (
  id uuid primary key default gen_random_uuid(),
  agregado_id uuid not null references public.agregado (id) on delete cascade,
  pessoa_id uuid not null references public.pessoa (id) on delete cascade,
  tag_id uuid not null references public.nfc_tag (id) on delete cascade,
  lido_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index nfc_leitura_recente_idx on public.nfc_leitura (pessoa_id, tag_id, lido_em desc);
-- Só a Edge Function (service role): sem políticas.
alter table public.nfc_leitura enable row level security;
revoke all on public.nfc_leitura from anon, authenticated;

-- O autocolante tem de apontar para um item do mesmo agregado.
create or replace function public.nfc_tag_do_meu_agregado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.item i where i.id = new.item_id and i.agregado_id = new.agregado_id
  ) then
    raise exception 'Item de outro agregado';
  end if;
  return new;
end;
$$;
create trigger nfc_tag_mesmo_agregado before insert or update on public.nfc_tag
  for each row execute function public.nfc_tag_do_meu_agregado();

-- ---------------------------------------------------------------------------
-- Notificações (secção 9). Registo do que já foi enviado: o cron pode correr duas vezes
-- (ou repetir depois de uma falha) sem mandar o mesmo resumo duas vezes.
-- ---------------------------------------------------------------------------
create table public.notificacao_enviada (
  id uuid primary key default gen_random_uuid(),
  agregado_id uuid not null references public.agregado (id) on delete cascade,
  pessoa_id uuid not null references public.pessoa (id) on delete cascade,
  tipo text not null check (tipo in ('resumo_dia', 'contas_no_dia', 'resumo_semana', 'outro_tratou')),
  chave text not null, -- ex.: '2026-12-08' ou o id da conclusão
  criado_em timestamptz not null default now(),
  unique (pessoa_id, tipo, chave)
);
alter table public.notificacao_enviada enable row level security;
revoke all on public.notificacao_enviada from anon, authenticated;

-- Quando alguém trata (app ou NFC), a função vê se era do outro e se ele quer saber.
create or replace function public.conclusao_avisar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.feita_por is not null and new.origem <> 'debito_direto' then
    perform public.acordar_funcao(
      'notificacoes', jsonb_build_object('acao', 'tratado', 'conclusao_id', new.id)
    );
  end if;
  return null;
end;
$$;
create trigger conclusao_avisar after insert on public.conclusao
  for each row execute function public.conclusao_avisar();

-- De hora a hora (minuto 1): débitos diretos (06:00 de Lisboa), resumo do dia e contas (08:00),
-- resumo da semana (domingo, 21:00). A função vê a hora de Lisboa, por isso a mudança da hora
-- não mexe nos horários.
select cron.schedule(
  'notificacoes',
  '1 * * * *',
  $$select public.acordar_funcao('notificacoes', '{"acao": "hora"}')$$
);

-- Limpeza: registos de envio e leituras NFC com mais de 60 dias.
select cron.schedule(
  'notificacoes-limpeza',
  '30 3 * * *',
  $$delete from public.notificacao_enviada where criado_em < now() - interval '60 days';
    delete from public.nfc_leitura where lido_em < now() - interval '60 days'$$
);
