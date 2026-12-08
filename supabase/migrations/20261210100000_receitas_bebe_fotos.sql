-- Cá por Casa · Migração 6 (Dia 5): receitas, bebé e fotografias.
-- As tabelas já existem desde a migração 2; aqui só se apertam regras e se junta o que faltava.

-- ---------------------------------------------------------------------------
-- Receitas: cada pessoa só dá (e limpa) a sua opinião (secção 7.4).
-- Continua a ver as do outro (mesmo agregado).
-- ---------------------------------------------------------------------------
drop policy "receita_opiniao: criar" on public.receita_opiniao;
drop policy "receita_opiniao: editar" on public.receita_opiniao;
drop policy "receita_opiniao: apagar" on public.receita_opiniao;

create policy "receita_opiniao: criar a minha" on public.receita_opiniao
  for insert to authenticated
  with check (agregado_id = public.meu_agregado_id() and pessoa_id = public.minha_pessoa_id());
create policy "receita_opiniao: editar a minha" on public.receita_opiniao
  for update to authenticated
  using (agregado_id = public.meu_agregado_id() and pessoa_id = public.minha_pessoa_id())
  with check (agregado_id = public.meu_agregado_id() and pessoa_id = public.minha_pessoa_id());
create policy "receita_opiniao: apagar a minha" on public.receita_opiniao
  for delete to authenticated
  using (agregado_id = public.meu_agregado_id() and pessoa_id = public.minha_pessoa_id());

-- A receita tem de ser do mesmo agregado que a opinião (e o ingrediente).
create or replace function public.receita_do_meu_agregado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.receita r where r.id = new.receita_id and r.agregado_id = new.agregado_id
  ) then
    raise exception 'Receita de outro agregado';
  end if;
  return new;
end;
$$;

create trigger receita_opiniao_mesmo_agregado before insert or update on public.receita_opiniao
  for each row execute function public.receita_do_meu_agregado();
create trigger receita_ingrediente_mesmo_agregado before insert or update on public.receita_ingrediente
  for each row execute function public.receita_do_meu_agregado();

-- Ingredientes nas compras: procurar pela receita de origem.
create index compra_item_origem_receita_idx on public.compra_item (origem_receita_id)
  where origem_receita_id is not null;

-- ---------------------------------------------------------------------------
-- Bebé · modo noite: só um registo a decorrer de cada tipo (mamada, sono) por agregado,
-- para os dois telemóveis não abrirem duas mamadas ao mesmo tempo.
-- ---------------------------------------------------------------------------
create unique index bebe_registo_um_a_decorrer
  on public.bebe_registo (agregado_id, tipo)
  where fim is null;

-- A fralda é instantânea: fim = início.
alter table public.bebe_registo
  add constraint bebe_registo_fralda_instantanea check (tipo <> 'fralda' or (fim is not null and fim = inicio));

-- ---------------------------------------------------------------------------
-- Fotografias (secção 10): espaço usado no bucket "fotos" pelo meu agregado
-- (para Definições, limite de 1 GB do plano gratuito).
-- ---------------------------------------------------------------------------
create or replace function public.espaco_fotos()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum((o.metadata ->> 'size')::bigint), 0)
  from storage.objects o
  where o.bucket_id = 'fotos'
    and (storage.foldername(o.name))[1] = public.meu_agregado_id()::text
$$;

revoke execute on function public.espaco_fotos() from public, anon;
grant execute on function public.espaco_fotos() to authenticated;
