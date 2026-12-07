-- Cá por Casa · Migração 3: acesso (só Nuno e Rita), ligação conta→pessoa, bucket de fotos.

-- ---------------------------------------------------------------------------
-- Auth hook "before user created": só emails que existam em pessoa (ajuste 3).
-- Ativado em supabase/config.jsonc (local) e em Authentication › Hooks (cloud).
-- ---------------------------------------------------------------------------
create or replace function public.hook_antes_criar_utilizador(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_email text := lower(event -> 'user' ->> 'email');
begin
  if v_email is not null and exists (
    select 1 from public.pessoa p where lower(p.email) = v_email and p.user_id is null
  ) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Esta conta Google não tem acesso ao Cá por Casa.'
    )
  );
end;
$$;

grant execute on function public.hook_antes_criar_utilizador(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_antes_criar_utilizador(jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Depois de criada a conta: liga-a à pessoa com o mesmo email e cria as preferências.
-- ---------------------------------------------------------------------------
create or replace function public.ligar_conta_a_pessoa()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pessoa public.pessoa%rowtype;
begin
  update public.pessoa p
     set user_id = new.id
   where lower(p.email) = lower(new.email) and p.user_id is null
  returning * into v_pessoa;

  if v_pessoa.id is not null then
    insert into public.preferencia (pessoa_id, agregado_id, criado_por)
    values (v_pessoa.id, v_pessoa.agregado_id, v_pessoa.id)
    on conflict (pessoa_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger ao_criar_utilizador
  after insert on auth.users
  for each row execute function public.ligar_conta_a_pessoa();

-- ---------------------------------------------------------------------------
-- Configuração inicial do agregado (produção: correr uma vez no SQL Editor).
-- Idempotente: volta a correr para mudar emails ou a data do bebé.
-- ---------------------------------------------------------------------------
create or replace function public.configurar_agregado(
  p_nome text,
  p_email_nuno text,
  p_email_rita text,
  p_bebe_nascimento date default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agregado uuid;
begin
  select id into v_agregado from public.agregado order by criado_em limit 1;
  if v_agregado is null then
    insert into public.agregado (nome, bebe_nascimento)
    values (p_nome, p_bebe_nascimento)
    returning id into v_agregado;
  else
    update public.agregado
       set nome = p_nome, bebe_nascimento = coalesce(p_bebe_nascimento, bebe_nascimento)
     where id = v_agregado;
  end if;

  insert into public.pessoa (agregado_id, chave, nome, inicial, cor, email)
  values
    (v_agregado, 'nuno', 'Nuno', 'N', 'acc', lower(p_email_nuno)),
    (v_agregado, 'rita', 'Rita', 'R', 'soft', lower(p_email_rita))
  on conflict (agregado_id, chave) do update set email = excluded.email;

  -- Se as contas já existirem (ex.: emails corrigidos), liga-as agora.
  update public.pessoa p
     set user_id = u.id
    from auth.users u
   where p.agregado_id = v_agregado and p.user_id is null and lower(u.email) = p.email;

  return v_agregado;
end;
$$;

revoke execute on function public.configurar_agregado(text, text, text, date) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: bucket privado "fotos", caminho agregado_id/modulo/uuid.webp (secção 10).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 1048576, array['image/webp'])
on conflict (id) do nothing;

create policy "fotos: ver as do meu agregado" on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = public.meu_agregado_id()::text);
create policy "fotos: enviar para o meu agregado" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = public.meu_agregado_id()::text);
create policy "fotos: substituir as do meu agregado" on storage.objects
  for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = public.meu_agregado_id()::text);
create policy "fotos: apagar as do meu agregado" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = public.meu_agregado_id()::text);
