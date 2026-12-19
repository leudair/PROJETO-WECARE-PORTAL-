-- Visao geral do CEO (19/12/2026): dados para o painel que sera mostrado ao socio investidor.
--   portal_visao_geral(ano) -> so admin. Devolve:
--     mes:      mes atual ate hoje x mesmas datas do mes anterior (vendas do Financeiro = wa_links pagos,
--               custo de IA = wa_ia_uso). Corrige a comparacao "mes parcial x mes inteiro".
--     mensal:   por mes do ano: anuncios e custo operacional (fechamentos semanais, financial_entries)
--               e custo de IA (wa_ia_uso, existe desde 03/11/2026).
--     ranking:  por pessoa no ano (inclui quem saiu): faturamento, custos e resultado.
create or replace function public.portal_visao_geral(p_ano int)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_de date := date_trunc('month', v_hoje)::date;
  -- mesmas datas do mes anterior; dia que nao existe (ex.: 31) vira o ultimo dia do mes
  v_ant_de date := (v_de - interval '1 month')::date;
  v_ant_ate date := least((v_hoje - interval '1 month')::date, (v_de - 1));
  v_dolar numeric := coalesce((select nullif(replace(regexp_replace(valor, '[^0-9.,]', '', 'g'), ',', '.'), '')::numeric
                               from wa_config where chave = 'dolar_brl' limit 1), 5.97);
  v_ano_ini date := make_date(p_ano, 1, 1);
  v_ano_fim date := make_date(p_ano + 1, 1, 1);
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'sem_permissao';
  end if;

  return (
    with periodo(nome, de, ate) as (
      values ('atual', v_de, v_hoje), ('anterior', v_ant_de, v_ant_ate)
    ), vendas as (
      select p.nome,
             count(l.*) qtd,
             coalesce(sum(coalesce(l.valor_pago, l.valor)), 0) valor
      from periodo p
      left join wa_links l on l.status = 'pago'
        and l.pago_em >= (p.de::timestamp at time zone 'America/Sao_Paulo')
        and l.pago_em < ((p.ate + 1)::timestamp at time zone 'America/Sao_Paulo')
      group by p.nome
    ), ia as (
      select p.nome, coalesce(sum(u.custo_usd), 0) * v_dolar brl
      from periodo p
      left join wa_ia_uso u on u.criado_em >= (p.de::timestamp at time zone 'America/Sao_Paulo')
        and u.criado_em < ((p.ate + 1)::timestamp at time zone 'America/Sao_Paulo')
      group by p.nome
    ), mes as (
      select jsonb_object_agg(v.nome, jsonb_build_object(
        'de', p.de, 'ate', p.ate,
        'vendas_qtd', v.qtd, 'faturamento', v.valor,
        'ticket', case when v.qtd > 0 then round(v.valor / v.qtd, 2) else 0 end,
        'custo_ia', round(i.brl, 2)
      )) j
      from vendas v join ia i using (nome) join periodo p using (nome)
    ), fe as (
      select e.*, to_char(e.week_start_date, 'YYYY-MM') mes
      from financial_entries e
      where e.status = 'confirmado' and e.week_start_date >= v_ano_ini and e.week_start_date < v_ano_fim
    ), ia_mes as (
      select to_char(u.criado_em at time zone 'America/Sao_Paulo', 'YYYY-MM') mes, sum(u.custo_usd) * v_dolar brl
      from wa_ia_uso u
      where u.criado_em >= (v_ano_ini::timestamp at time zone 'America/Sao_Paulo')
        and u.criado_em < (v_ano_fim::timestamp at time zone 'America/Sao_Paulo')
      group by 1
    ), meses as (
      select to_char(make_date(p_ano, m, 1), 'YYYY-MM') mes from generate_series(1, 12) m
    ), mensal as (
      select jsonb_agg(jsonb_build_object(
        'mes', ms.mes,
        'fechamento', coalesce((select sum(faturamento) from fe where fe.mes = ms.mes), 0),
        'anuncios', coalesce((select sum(custo_anuncios) from fe where fe.mes = ms.mes), 0),
        'custo_operacional', coalesce((select sum(custo_operacional) from fe where fe.mes = ms.mes), 0),
        'custo_ia', round(coalesce((select brl from ia_mes where ia_mes.mes = ms.mes), 0), 2)
      ) order by ms.mes) j
      from meses ms
    ), pessoas as (
      select e.employee_id,
             max(pr.full_name) nome,
             max(f.codigo) codigo,
             count(*) semanas,
             min(e.week_start_date) primeira,
             max(e.week_start_date) ultima,
             sum(e.faturamento) faturamento,
             sum(e.custo_operacional) custo_operacional,
             sum(e.custo_anuncios) anuncios
      from fe e
      join profiles pr on pr.id = e.employee_id
      left join wa_funcionarios f on f.profile_id = e.employee_id
      group by e.employee_id
    ), pessoas_ia as (
      select p.*,
             coalesce((select sum(u.custo_usd) from wa_ia_uso u
                       where p.codigo ~* '^W\d+$'
                         and lower(u.tipo) like 'z' || lower(p.codigo) || '\_%'
                         and u.criado_em >= (v_ano_ini::timestamp at time zone 'America/Sao_Paulo')
                         and u.criado_em < (v_ano_fim::timestamp at time zone 'America/Sao_Paulo')), 0) * v_dolar custo_ia
      from pessoas p
    ), ranking as (
      select jsonb_agg(jsonb_build_object(
        'nome', nome,
        'codigo', codigo,
        'semanas', semanas,
        'primeira', primeira,
        'ultima', ultima,
        'saiu', nome ilike '%vago%' or ultima < v_hoje - 21,
        'faturamento', faturamento,
        'custo_operacional', custo_operacional,
        'anuncios', anuncios,
        'custo_ia', round(custo_ia, 2),
        'resultado', round(faturamento - custo_operacional - anuncios - custo_ia, 2),
        'margem', case when faturamento > 0
                       then round((faturamento - custo_operacional - anuncios - custo_ia) / faturamento * 100, 1) end
      ) order by faturamento desc) j
      from pessoas_ia
    )
    select jsonb_build_object(
      'ano', p_ano,
      'hoje', v_hoje,
      'dolar', v_dolar,
      'mes', (select j from mes),
      'mensal', (select j from mensal),
      'ranking', coalesce((select j from ranking), '[]'::jsonb)
    )
  );
end;
$$;
revoke execute on function public.portal_visao_geral(int) from anon, public;
grant execute on function public.portal_visao_geral(int) to authenticated;
