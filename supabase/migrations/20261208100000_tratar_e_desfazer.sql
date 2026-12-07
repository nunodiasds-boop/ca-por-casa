-- Dia 2 — Tratar e Desfazer atómicos.
-- O cálculo das datas é feito no cliente pelo motor (src/core/recorrencia); estas funções só
-- garantem que a conclusão e a alteração do item acontecem juntas, e que dois toques ao mesmo
-- tempo (o Nuno e a Rita) não tratam o mesmo ciclo duas vezes.
-- security invoker: as políticas RLS de item e conclusao aplicam-se a quem chama.

create or replace function public.tratar_item(
  p_item_id uuid,
  p_esperado_proxima_data date,
  p_esperado_adiado_para date,
  p_nova_proxima_data date,
  p_novo_proximo_quem public.chave_pessoa,
  p_origem public.origem_conclusao default 'app'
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
  select * into v_item from public.item where id = p_item_id for update;
  if not found then
    raise exception 'item_nao_encontrado' using errcode = 'P0002';
  end if;

  -- Guarda otimista: se o ciclo mudou desde que o cliente leu o item, alguém já tratou ou adiou.
  if v_item.proxima_data is distinct from p_esperado_proxima_data
     or v_item.adiado_para is distinct from p_esperado_adiado_para then
    raise exception 'item_alterado' using errcode = 'P0001',
      hint = 'O item mudou entre a leitura e o toque. Volta a ler e tenta outra vez.';
  end if;

  if v_item.proxima_data is null then
    raise exception 'item_ja_concluido' using errcode = 'P0001';
  end if;

  if p_origem = 'debito_direto' and not (v_item.tipo = 'conta' and v_item.debito_direto) then
    raise exception 'sem_debito_direto' using errcode = 'P0001';
  end if;

  insert into public.conclusao (
    item_id, agregado_id, feita_por, origem,
    anterior_proxima_data, anterior_adiado_para, anterior_proximo_quem
  )
  values (
    v_item.id, v_item.agregado_id,
    case when p_origem = 'debito_direto' then null else public.minha_pessoa_id() end,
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

-- Desfazer repõe exatamente o estado anterior (data, adiamento e vez).
-- Só a conclusão mais recente de cada item pode ser desfeita, para não repor um estado antigo
-- por cima de um tratamento posterior.
create or replace function public.desfazer_conclusao(p_conclusao_id uuid)
returns public.item
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_conclusao public.conclusao;
  v_item public.item;
begin
  select * into v_conclusao from public.conclusao where id = p_conclusao_id for update;
  if not found then
    raise exception 'conclusao_nao_encontrada' using errcode = 'P0002';
  end if;
  if v_conclusao.desfeita then
    raise exception 'conclusao_ja_desfeita' using errcode = 'P0001';
  end if;

  perform 1 from public.item where id = v_conclusao.item_id for update;

  if exists (
    select 1 from public.conclusao c
     where c.item_id = v_conclusao.item_id
       and not c.desfeita
       and c.id <> v_conclusao.id
       and (c.feita_em, c.id) > (v_conclusao.feita_em, v_conclusao.id)
  ) then
    raise exception 'so_a_ultima_conclusao' using errcode = 'P0001';
  end if;

  update public.conclusao set desfeita = true where id = v_conclusao.id;

  update public.item
     set proxima_data = v_conclusao.anterior_proxima_data,
         adiado_para = v_conclusao.anterior_adiado_para,
         proximo_quem = v_conclusao.anterior_proximo_quem
   where id = v_conclusao.item_id
  returning * into v_item;

  return v_item;
end;
$$;

revoke execute on function public.tratar_item(uuid, date, date, date, public.chave_pessoa, public.origem_conclusao)
  from public, anon;
revoke execute on function public.desfazer_conclusao(uuid) from public, anon;
grant execute on function public.tratar_item(uuid, date, date, date, public.chave_pessoa, public.origem_conclusao)
  to authenticated, service_role;
grant execute on function public.desfazer_conclusao(uuid) to authenticated, service_role;
