-- Cá por Casa · Dados do protótipo (secção 18). Só para o Supabase local (`supabase db reset`).
-- Os emails verdadeiros ficam em supabase/seed.local.sql (fora do git; ver seed.local.sql.example).
-- As datas são relativas ao dia do reset, para haver sempre algo atrasado, para hoje e em breve.

-- Próximo dia D do mês, a partir de hoje (dia 31 → último dia do mês, dúvida 12).
create function pg_temp.proximo_dia_mes(dia int, desde date default current_date)
returns date language sql as $$
  with m as (
    select generate_series(date_trunc('month', desde)::date, (date_trunc('month', desde) + interval '13 months')::date, interval '1 month')::date as mes
  )
  select min(least(mes + (dia - 1), (mes + interval '1 month - 1 day')::date))
  from m
  where least(mes + (dia - 1), (mes + interval '1 month - 1 day')::date) >= desde
$$;

-- Próxima data com um destes meses e dia, a partir de hoje.
create function pg_temp.proxima_mes_dia(meses int[], dia int, desde date default current_date)
returns date language sql as $$
  select min(make_date(a, m, dia))
  from unnest(array[extract(year from desde)::int, extract(year from desde)::int + 1]) a, unnest(meses) m
  where make_date(a, m, dia) >= desde
$$;

-- Próximo dia da semana (1 = segunda … 7 = domingo), hoje incluído.
create function pg_temp.proximo_dia_semana(dow int, desde date default current_date)
returns date language sql as $$
  select desde + ((dow - extract(isodow from desde)::int + 7) % 7)
$$;

do $$
declare
  ag uuid := public.configurar_agregado('Cá por Casa', 'nuno@exemplo.pt', 'rita@exemplo.pt', date '2027-01-20');
  nuno uuid;
  rita uuid;
  i_vidro uuid;
  i_exaustor uuid;
  i_biberoes uuid;
  i_lencois uuid;
  i_frigorifico uuid;
  i_condominio uuid;
  r_caril uuid;
  r_bacalhau uuid;
  r_risotto uuid;
  r_shakshuka uuid;
begin
  select id into nuno from public.pessoa where agregado_id = ag and chave = 'nuno';
  select id into rita from public.pessoa where agregado_id = ag and chave = 'rita';

  -- -------------------------------------------------------------------------
  -- Tarefas e contas
  -- -------------------------------------------------------------------------
  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, essencial,
                           proxima_data, mb_entidade, mb_referencia, para_calendario)
  values (ag, nuno, 'conta', 'Pagar condomínio', 'mensal', 'FREQ=MONTHLY;BYMONTHDAY=6', 'fixa', 3, 'nuno', true,
          pg_temp.proximo_dia_mes(6, current_date - 3), '21212', '123456789', true)
  returning id into i_condominio;

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, proxima_data)
  values (ag, rita, 'tarefa', 'Trocar lençóis', 'semanal', 'FREQ=WEEKLY', 'depois_feita', 1, 'qualquer', current_date - 1)
  returning id into i_lencois;

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, proxima_data)
  values (ag, rita, 'tarefa', 'Regar plantas', 'semanal', 'FREQ=WEEKLY;BYDAY=MO', 'fixa', 1, 'rita',
          pg_temp.proximo_dia_semana(1));

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, proxima_data)
  values (ag, nuno, 'tarefa', 'Levar o vidro ao ecoponto', 'semanal', 'FREQ=WEEKLY', 'depois_feita', 1, 'nuno', current_date + 2)
  returning id into i_vidro;

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, essencial,
                           proxima_data, debito_direto, para_calendario)
  values (ag, rita, 'conta', 'Eletricidade', 'mensal', 'FREQ=MONTHLY;BYMONTHDAY=10', 'fixa', 3, 'rita', true,
          pg_temp.proximo_dia_mes(10), true, true);

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, essencial,
                           proxima_data, para_calendario)
  values (ag, nuno, 'conta', 'Internet', 'mensal', 'FREQ=MONTHLY;BYMONTHDAY=12', 'fixa', 3, 'nuno', true,
          pg_temp.proximo_dia_mes(12), true);

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, proximo_quem, proxima_data)
  values (ag, nuno, 'tarefa', 'Limpar frigorífico', 'mensal', 'FREQ=MONTHLY', 'depois_feita', 3, 'alternar', 'rita', current_date)
  returning id into i_frigorifico;

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, proxima_data)
  values (ag, nuno, 'tarefa', 'Limpar filtro do exaustor', 'trimestral', 'FREQ=MONTHLY;INTERVAL=3', 'depois_feita', 7, 'qualquer',
          current_date + 5)
  returning id into i_exaustor;

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, proxima_data, para_calendario)
  values (ag, nuno, 'tarefa', 'Purgar radiadores', 'semestral', 'FREQ=YEARLY;BYMONTH=4,10;BYMONTHDAY=1', 'fixa', 14, 'nuno',
          pg_temp.proxima_mes_dia(array[4, 10], 1), true);

  -- Dezembro já começou: fica atrasada, para se ver o estado "Atrasada".
  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, essencial, proxima_data, para_calendario)
  values (ag, rita, 'tarefa', 'Testar detetor de fumo', 'semestral', 'FREQ=YEARLY;BYMONTH=6,12;BYMONTHDAY=1', 'fixa', 14, 'rita', true,
          pg_temp.proxima_mes_dia(array[6, 12], 1, current_date - 10), true);

  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, essencial, proxima_data, para_calendario)
  values (ag, nuno, 'conta', 'Renovar seguro do carro', 'anual', 'FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=1', 'fixa', 14, 'nuno', true,
          pg_temp.proxima_mes_dia(array[3], 1), true);

  -- Dúvida 20: diário, a partir da data prevista de nascimento, essencial.
  insert into public.item (agregado_id, criado_por, tipo, titulo, periodicidade, rrule, modo, janela_dias, quem, essencial,
                           data_inicio, proxima_data, etiquetas)
  values (ag, rita, 'tarefa', 'Esterilizar biberões', 'personalizada', 'FREQ=DAILY', 'depois_feita', 0, 'qualquer', true,
          date '2027-01-20', date '2027-01-20', array['bebe'])
  returning id into i_biberoes;

  -- Histórico para mostrar "Última vez".
  insert into public.conclusao (agregado_id, criado_por, item_id, feita_por, feita_em) values
    (ag, rita, i_lencois, rita, now() - interval '8 days'),
    (ag, nuno, i_frigorifico, nuno, now() - interval '1 month'),
    (ag, nuno, i_condominio, nuno, now() - interval '1 month'),
    (ag, rita, i_exaustor, rita, now() - interval '85 days');

  -- NFC
  insert into public.nfc_tag (agregado_id, criado_por, slug, item_id, sitio) values
    (ag, nuno, 'porta', i_vidro, 'Porta da entrada'),
    (ag, nuno, 'exaustor', i_exaustor, 'Exaustor da cozinha'),
    (ag, nuno, 'biberoes', i_biberoes, 'Esterilizador');

  -- -------------------------------------------------------------------------
  -- Agendamentos (dúvida 20: datas fictícias nas próximas 2 semanas)
  -- -------------------------------------------------------------------------
  insert into public.item (agregado_id, criado_por, tipo, titulo, quem, proxima_data, hora, duracao_min, para_calendario, local, etiquetas) values
    (ag, nuno, 'agendamento', 'Dentista', 'nuno', current_date + 3, '15:00', 60, true, null, '{}'),
    (ag, rita, 'agendamento', 'Consulta obstetrícia', 'ambos', current_date + 5, '10:30', 60, true, null, array['bebe']),
    (ag, rita, 'agendamento', 'Aula de preparação para o parto', 'ambos', current_date + 9, '18:30', 90, true, null, array['bebe']);

  -- -------------------------------------------------------------------------
  -- Compras
  -- -------------------------------------------------------------------------
  insert into public.compra_item (agregado_id, criado_por, nome, seccao, frequente) values
    (ag, rita, 'Leite', 'laticinios', true),
    (ag, rita, 'Ovos', 'laticinios', true),
    (ag, nuno, 'Pão', 'padaria', true),
    (ag, rita, 'Bananas', 'fruta', true),
    (ag, nuno, 'Detergente da loiça', 'limpeza', true),
    (ag, rita, 'Fraldas tamanho 1', 'bebe', true),
    (ag, nuno, 'Café', 'mercearia', true);

  -- -------------------------------------------------------------------------
  -- Receitas
  -- -------------------------------------------------------------------------
  insert into public.receita (agregado_id, criado_por, titulo, fonte, etiquetas) values (ag, rita, 'Caril de grão com espinafres', 'site', array['vegetariano']) returning id into r_caril;
  insert into public.receita (agregado_id, criado_por, titulo, fonte, etiquetas) values (ag, nuno, 'Bacalhau à Brás', 'livro da avó', array['peixe']) returning id into r_bacalhau;
  insert into public.receita (agregado_id, criado_por, titulo, fonte, etiquetas) values (ag, rita, 'Risotto de cogumelos', 'Instagram', array['vegetariano']) returning id into r_risotto;
  insert into public.receita (agregado_id, criado_por, titulo, fonte, etiquetas) values (ag, nuno, 'Shakshuka', 'site', array['ovos']) returning id into r_shakshuka;

  insert into public.receita_ingrediente (agregado_id, criado_por, receita_id, texto, ordem) values
    (ag, rita, r_caril, 'Grão-de-bico cozido', 1), (ag, rita, r_caril, 'Espinafres', 2), (ag, rita, r_caril, 'Leite de coco', 3), (ag, rita, r_caril, 'Caril em pó', 4),
    (ag, nuno, r_bacalhau, 'Bacalhau desfiado', 1), (ag, nuno, r_bacalhau, 'Batata palha', 2), (ag, nuno, r_bacalhau, 'Ovos', 3), (ag, nuno, r_bacalhau, 'Cebola', 4), (ag, nuno, r_bacalhau, 'Azeitonas', 5),
    (ag, rita, r_risotto, 'Arroz arbóreo', 1), (ag, rita, r_risotto, 'Cogumelos', 2), (ag, rita, r_risotto, 'Parmesão', 3), (ag, rita, r_risotto, 'Caldo de legumes', 4),
    (ag, nuno, r_shakshuka, 'Ovos', 1), (ag, nuno, r_shakshuka, 'Tomate pelado', 2), (ag, nuno, r_shakshuka, 'Pimento', 3), (ag, nuno, r_shakshuka, 'Cominhos', 4);

  insert into public.receita_opiniao (agregado_id, criado_por, receita_id, pessoa_id, valor) values
    (ag, nuno, r_bacalhau, nuno, 'repetir'), (ag, rita, r_bacalhau, rita, 'repetir'),
    (ag, rita, r_caril, rita, 'repetir'), (ag, nuno, r_caril, nuno, 'talvez');

  -- -------------------------------------------------------------------------
  -- Bebé: atividades 0–3 meses
  -- -------------------------------------------------------------------------
  insert into public.bebe_atividade (agregado_id, criado_por, faixa, texto, ordem) values
    (ag, rita, '0-3', 'Tempo de barriga para baixo', 1),
    (ag, rita, '0-3', 'Ler em voz alta todos os dias', 2),
    (ag, rita, '0-3', 'Primeiro passeio ao ar livre', 3),
    (ag, rita, '0-3', 'Mostrar imagens a preto e branco', 4),
    (ag, rita, '0-3', 'Primeiro banho juntos', 5),
    (ag, rita, '0-3', 'Cantar a mesma canção ao deitar', 6);
end;
$$;
