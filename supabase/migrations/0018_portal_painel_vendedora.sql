-- Painel da vendedora: numeros que batem com o Financeiro.
--
-- Antes, o quadro "Vendas" so contava contatos marcados como "comprou" no portal
-- e vendas do site; as vendas que elas lancam no numero Financeiro (wa_links,
-- uma linha por venda, com dia e valor) ficavam de fora. Os quadros "Disparos"
-- liam o WhatsApp antigo (Z-API, desligado), nao o Telegram.
--
-- Funcoes novas (todas checam: a propria vendedora ou admin):
--   portal_painel_vendedora(profile, dias) -> numeros do periodo + mesmos dias do mes anterior
--   portal_minhas_vendas(profile, dias)    -> lista das vendas do periodo, com dados do cliente
--   portal_cards_telegram(profile, dias, grupo, confirmar) -> previa ou envio dos cards no Telegram
--                                    para todos os clientes do filtro (vendas ou links nao pagos)
--   portal_custo_ia(de, ate)               -> so admin: custo de IA x faturamento por vendedora

-- Mesmo cliente com/sem 55 e com/sem o 9: DDD + ultimos 8 digitos (igual a funcao de disparo).
create or replace function public.portal_chave_tel(p text)
returns text
language sql
immutable
as $$
  select case
    when d is null or d = '' then null
    when length(d) < 10 then d
    else left(d, 2) || right(d, 8)
  end
  from (
    select case
      when x like '55%' and length(x) >= 12 then substr(x, 3)
      else x
    end d
    from (select regexp_replace(coalesce(p, ''), '\D', '', 'g') x) a
  ) b;
$$;

-- Primeiro nome "limpo" para a saudacao: tira (C1), numeros e sobra so a 1a palavra.
create or replace function public.portal_primeiro_nome(p text)
returns text
language sql
immutable
as $$
  select nullif(initcap(lower(split_part(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '\([^)]*\)', '', 'g'), '[^[:alpha:] ]', ' ', 'g')), ' ', 1))), '');
$$;

-- Vendas pagas de uma vendedora num intervalo: Financeiro (wa_links), loja e IA WeCare (site).
-- Interna: sem grant para ninguem; as funcoes publicas abaixo checam a permissao antes.
create or replace function public._portal_vendas(p_func bigint, p_codigo text, p_ini timestamptz, p_fim timestamptz)
returns table (origem text, quando timestamptz, valor numeric, telefone text, nome text, descricao text)
language sql
stable
security definer
set search_path = public
as $$
  select 'financeiro', l.pago_em, coalesce(l.valor_pago, l.valor), l.cliente_telefone, null::text, l.descricao
  from wa_links l
  where l.funcionario_id = p_func and l.status = 'pago'
    and l.pago_em >= p_ini and l.pago_em < p_fim
  union all
  select 'loja', p.pago_em, coalesce(p.valor_pago, p.subtotal), p.whatsapp, p.nome, null::text
  from loja_pedidos p
  where p_codigo is not null and lower(p.ref_slug) = lower(p_codigo) and p.status = 'pago'
    and p.pago_em >= p_ini and p.pago_em < p_fim
  union all
  select 'ia', p.pago_em, coalesce(p.valor_pago, p.valor), s.whatsapp, s.nome, p.resumo
  from site_pedidos p
  join site_conversas s on s.id = p.conversa_id
  where p_codigo is not null and lower(s.vendedora_id) = lower(p_codigo)
    and p.status = 'pago' and not coalesce(p.teste, false)
    and p.pago_em >= p_ini and p.pago_em < p_fim;
$$;
revoke execute on function public._portal_vendas(bigint, text, timestamptz, timestamptz) from anon, authenticated, public;

create or replace function public._portal_metricas(p_func bigint, p_codigo text, p_de date, p_ate date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ini timestamptz := (p_de::timestamp) at time zone 'America/Sao_Paulo';
  v_fim timestamptz := ((p_ate + 1)::timestamp) at time zone 'America/Sao_Paulo';
  v jsonb;
begin
  select jsonb_build_object(
    'de', p_de, 'ate', p_ate,
    'vendas_qtd', count(*),
    'vendas_valor', coalesce(sum(valor), 0),
    'financeiro_qtd', count(*) filter (where origem = 'financeiro'),
    'financeiro_valor', coalesce(sum(valor) filter (where origem = 'financeiro'), 0),
    'loja_qtd', count(*) filter (where origem = 'loja'),
    'loja_valor', coalesce(sum(valor) filter (where origem = 'loja'), 0),
    'ia_qtd', count(*) filter (where origem = 'ia'),
    'ia_valor', coalesce(sum(valor) filter (where origem = 'ia'), 0)
  ) into v
  from public._portal_vendas(p_func, p_codigo, v_ini, v_fim);

  select v || jsonb_build_object(
    'tg_enviados', count(*) filter (where t.enviado_em >= v_ini and t.enviado_em < v_fim),
    'tg_abriram', count(*) filter (where t.aberto_em >= v_ini and t.aberto_em < v_fim),
    'tg_chamei', count(*) filter (where t.resultado = 'chamei' and t.confirmado_em >= v_ini and t.confirmado_em < v_fim),
    'tg_nao_consegui', count(*) filter (where t.resultado = 'nao_consegui' and t.confirmado_em >= v_ini and t.confirmado_em < v_fim)
  ) into v
  from telegram_lembretes t
  where t.funcionario_id = p_func
    and (t.enviado_em >= v_ini or t.aberto_em >= v_ini or t.confirmado_em >= v_ini);

  return v;
end;
$$;
revoke execute on function public._portal_metricas(bigint, text, date, date) from anon, authenticated, public;

-- p_dias: 1 = hoje, 7, 15, 30. Compara com as MESMAS datas do mes anterior
-- (13-19/12 contra 13-19/11; dia 31 que nao existe vira o ultimo dia do mes).
create or replace function public.portal_painel_vendedora(p_profile uuid, p_dias int)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_func public.wa_funcionarios%rowtype;
  v_ate date := (now() at time zone 'America/Sao_Paulo')::date;
  v_de date;
  v_origens jsonb;
begin
  if auth.uid() is null or (p_profile <> auth.uid() and not public.is_admin()) then
    raise exception 'sem_permissao';
  end if;
  select * into v_func from wa_funcionarios where profile_id = p_profile limit 1;
  if not found then
    return null;
  end if;
  v_de := v_ate - (greatest(least(coalesce(p_dias, 1), 90), 1) - 1);

  -- De onde sairam os cards enviados no periodo (ex.: "minhas-vendas: clientes dos ultimos 30 dias").
  select coalesce(jsonb_agg(jsonb_build_object('origem', o, 'qtd', n) order by n desc), '[]'::jsonb) into v_origens
  from (
    select coalesce(t.texto_original, 'outros') o, count(*) n
    from telegram_lembretes t
    where t.funcionario_id = v_func.id
      and t.enviado_em >= (v_de::timestamp) at time zone 'America/Sao_Paulo'
      and t.enviado_em < ((v_ate + 1)::timestamp) at time zone 'America/Sao_Paulo'
    group by 1
  ) x;

  return jsonb_build_object(
    'codigo', v_func.codigo,
    'dias', p_dias,
    'atual', public._portal_metricas(v_func.id, v_func.codigo, v_de, v_ate),
    'anterior', public._portal_metricas(v_func.id, v_func.codigo, (v_de - interval '1 month')::date, (v_ate - interval '1 month')::date),
    'mes', public._portal_metricas(v_func.id, v_func.codigo, date_trunc('month', v_ate)::date, v_ate),
    'origens', v_origens,
    'no_telegram', v_func.telegram_chat_id is not null
  );
end;
$$;
revoke execute on function public.portal_painel_vendedora(uuid, int) from anon, public;
grant execute on function public.portal_painel_vendedora(uuid, int) to authenticated;

-- Lista das vendas do periodo, com o nome do cliente quando o banco tem.
create or replace function public.portal_minhas_vendas(p_profile uuid, p_dias int)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_func public.wa_funcionarios%rowtype;
  v_ate date := (now() at time zone 'America/Sao_Paulo')::date;
  v_de date;
begin
  if auth.uid() is null or (p_profile <> auth.uid() and not public.is_admin()) then
    raise exception 'sem_permissao';
  end if;
  select * into v_func from wa_funcionarios where profile_id = p_profile limit 1;
  if not found then
    return null;
  end if;
  v_de := v_ate - (greatest(least(coalesce(p_dias, 7), 90), 1) - 1);

  return (
    with v as (
      select x.*, public.portal_chave_tel(x.telefone) k
      from public._portal_vendas(v_func.id, v_func.codigo,
        (v_de::timestamp) at time zone 'America/Sao_Paulo',
        ((v_ate + 1)::timestamp) at time zone 'America/Sao_Paulo') x
    ), n as (
      select distinct on (public.portal_chave_tel(c.phone)) public.portal_chave_tel(c.phone) k, c.name
      from contacts c
      where c.name is not null
        and public.portal_chave_tel(c.phone) in (select k from v where k is not null)
      order by public.portal_chave_tel(c.phone), (c.owner_id = p_profile) desc, c.updated_at desc
    )
    select jsonb_build_object(
      'de', v_de, 'ate', v_ate,
      'clientes', (select count(distinct k) from v where k is not null),
      'lista', coalesce(jsonb_agg(jsonb_build_object(
          'origem', v.origem, 'quando', v.quando, 'valor', v.valor,
          'telefone', regexp_replace(coalesce(v.telefone, ''), '\D', '', 'g'),
          'nome', coalesce(v.nome, n.name), 'descricao', v.descricao
        ) order by v.quando desc), '[]'::jsonb)
    )
    from v left join n on n.k = v.k
  );
end;
$$;
revoke execute on function public.portal_minhas_vendas(uuid, int) from anon, public;
grant execute on function public.portal_minhas_vendas(uuid, int) to authenticated;

-- Cards no Telegram para TODOS os clientes de um filtro, de uma vez:
--   p_grupo = 'vendas'    -> quem comprou no periodo (pos-venda: "como foi o servico?")
--   p_grupo = 'nao_pagos' -> quem pediu link de pagamento no periodo e nao pagou
-- p_confirmar = false: so conta (para a tela de confirmacao). true: agenda os cards.
-- Pula quem ja recebeu qualquer card desta vendedora nos ultimos 7 dias (nao repete).
create or replace function public.portal_cards_telegram(p_profile uuid, p_dias int, p_grupo text, p_confirmar boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_func public.wa_funcionarios%rowtype;
  v_ate date := (now() at time zone 'America/Sao_Paulo')::date;
  v_dias int := greatest(least(coalesce(p_dias, 7), 90), 1);
  v_de date;
  v_ini timestamptz;
  v_fim timestamptz;
  v_origem text;
  v_total int;
  v_novos int;
begin
  if auth.uid() is null or (p_profile <> auth.uid() and not public.is_admin()) then
    raise exception 'sem_permissao';
  end if;
  if p_grupo not in ('vendas', 'nao_pagos') then
    raise exception 'grupo_invalido';
  end if;
  select * into v_func from wa_funcionarios where profile_id = p_profile limit 1;
  if not found then
    raise exception 'sem_cadastro';
  end if;
  v_de := v_ate - (v_dias - 1);
  v_ini := (v_de::timestamp) at time zone 'America/Sao_Paulo';
  v_fim := ((v_ate + 1)::timestamp) at time zone 'America/Sao_Paulo';
  v_origem := (case when p_grupo = 'vendas' then 'minhas-vendas: clientes' else 'links-nao-pagos: clientes' end)
              || case when v_dias = 1 then ' de hoje' else ' dos últimos ' || v_dias || ' dias' end;

  create temp table _cv on commit drop as
  with base as (
    select x.telefone, x.nome, x.quando
    from public._portal_vendas(v_func.id, v_func.codigo, v_ini, v_fim) x
    where p_grupo = 'vendas'
    union all
    -- Pediu o link e nao pagou (mesma regra do quadro "Pagamentos nao aprovados"):
    -- link sem pagamento, ja fora do prazo, e sem outro link pago do mesmo telefone depois.
    select l.cliente_telefone, null, l.criado_em
    from wa_links l
    where p_grupo = 'nao_pagos'
      and l.funcionario_id = v_func.id and l.pago_em is null
      and l.criado_em >= v_ini and l.criado_em < v_fim
      and not (l.status = 'aguardando_pagamento' and coalesce(l.expira_em, l.criado_em + interval '2 days') > now())
      and not exists (
        select 1 from wa_links p
        where p.funcionario_id = l.funcionario_id
          and public.portal_chave_tel(p.cliente_telefone) = public.portal_chave_tel(l.cliente_telefone)
          and p.pago_em is not null and p.criado_em >= l.criado_em - interval '2 hours')
  ), u as (
    select distinct on (public.portal_chave_tel(telefone))
           public.portal_chave_tel(telefone) k, regexp_replace(telefone, '\D', '', 'g') telefone, nome
    from base
    where length(coalesce(public.portal_chave_tel(telefone), '')) >= 10
    order by public.portal_chave_tel(telefone), quando desc
  )
  select u.k, u.telefone,
         coalesce(u.nome, (select c.name from contacts c
                           where public.portal_chave_tel(c.phone) = u.k and c.name is not null
                           order by (c.owner_id = p_profile) desc, c.updated_at desc limit 1)) nome,
         exists (select 1 from telegram_lembretes t
                 where t.funcionario_id = v_func.id
                   and t.criado_em >= now() - interval '7 days'
                   and public.portal_chave_tel(t.cliente_telefone) = u.k) ja_recebeu
  from u;

  select count(*), count(*) filter (where not ja_recebeu) into v_total, v_novos from _cv;

  if not coalesce(p_confirmar, false) then
    return jsonb_build_object('clientes', v_total, 'enviar', v_novos, 'pulados', v_total - v_novos,
                              'no_telegram', v_func.telegram_chat_id is not null);
  end if;

  if v_func.telegram_chat_id is null then
    raise exception 'sem_telegram';
  end if;

  insert into telegram_lembretes (funcionario_id, cliente_nome, cliente_telefone, dias, texto_original,
                                  status, disparar_em, contato_data, texto_pronto)
  select v_func.id, c.nome, c.telefone, v_dias, v_origem, 'agendado', now(), v_ate,
         'Oi' || coalesce(', ' || public.portal_primeiro_nome(c.nome), '') || ', tudo bem com você?'
  from _cv c
  where not c.ja_recebeu;

  return jsonb_build_object('clientes', v_total, 'enviados', v_novos, 'pulados', v_total - v_novos);
end;
$$;
revoke execute on function public.portal_cards_telegram(uuid, int, text, boolean) from anon, public;
grant execute on function public.portal_cards_telegram(uuid, int, text, boolean) to authenticated;

-- So admin (CEO): custo de IA (wa_ia_uso, em dolar) x faturamento, por vendedora.
-- O custo de cada numero vem do prefixo do "tipo" (zw1_resposta -> W1). O que nao e
-- de nenhuma vendedora (numero principal z_, 0251, 6235, site sem dona...) fica em "CEO / Empresa".
create or replace function public.portal_custo_ia(p_de date, p_ate date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ini timestamptz := (p_de::timestamp) at time zone 'America/Sao_Paulo';
  v_fim timestamptz := ((p_ate + 1)::timestamp) at time zone 'America/Sao_Paulo';
  -- Cotacao: chave dolar_brl em wa_config (ja com IOF); sem ela, 5,97 (19/12/2026).
  v_dolar numeric := coalesce((select nullif(replace(regexp_replace(valor, '[^0-9.,]', '', 'g'), ',', '.'), '')::numeric
                               from wa_config where chave = 'dolar_brl' limit 1), 5.97);
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'sem_permissao';
  end if;

  return (
    with vend as (
      select f.id, f.codigo, f.nome, f.profile_id
      from wa_funcionarios f
      where f.codigo ~* '^W\d+$' and coalesce(f.ativo, true)
    ), uso as (
      select u.custo_usd,
             (select v.id from vend v where lower(u.tipo) like 'z' || lower(v.codigo) || '\_%' limit 1) func_id
      from wa_ia_uso u
      where u.criado_em >= v_ini and u.criado_em < v_fim
    ), linhas as (
      select v.codigo, v.nome,
             (select coalesce(sum(x.valor), 0) from public._portal_vendas(v.id, v.codigo, v_ini, v_fim) x) faturamento,
             (select coalesce(sum(custo_usd), 0) from uso where func_id = v.id) usd
      from vend v
      union all
      select 'CEO', 'CEO / Empresa',
             (select coalesce(sum(coalesce(l.valor_pago, l.valor)), 0) from wa_links l
              where l.status = 'pago' and l.pago_em >= v_ini and l.pago_em < v_fim
                and l.funcionario_id not in (select id from vend)),
             (select coalesce(sum(custo_usd), 0) from uso where func_id is null)
    )
    select jsonb_build_object(
      'de', p_de, 'ate', p_ate, 'dolar', v_dolar,
      'linhas', coalesce(jsonb_agg(jsonb_build_object(
        'codigo', codigo, 'nome', nome, 'faturamento', faturamento,
        'custo_usd', round(usd, 2), 'custo_brl', round(usd * v_dolar, 2),
        'pct', case when faturamento > 0 then round(usd * v_dolar / faturamento * 100, 1) end
      ) order by (codigo = 'CEO'), nullif(regexp_replace(codigo, '\D', '', 'g'), '')::int), '[]'::jsonb)
    ) from linhas
  );
end;
$$;
revoke execute on function public.portal_custo_ia(date, date) from anon, public;
grant execute on function public.portal_custo_ia(date, date) to authenticated;

