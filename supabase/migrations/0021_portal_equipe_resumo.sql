-- Central da equipe (/admin/employees): um resumo por acesso do portal.
-- Vendas do mes ate hoje x mesmas datas do mes anterior (Financeiro + loja + IA WeCare),
-- custo de IA do mes, ultima venda e ultimo acesso ao portal. So admin/gerente (is_admin).
create or replace function public.portal_equipe_resumo()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_ini date := date_trunc('month', v_hoje)::date;
  v_ini_ant date := (date_trunc('month', v_hoje) - interval '1 month')::date;
  -- mesmas datas do mes anterior (se o mes anterior for mais curto, para no ultimo dia dele)
  v_fim_ant date := least(v_ini_ant + (v_hoje - v_ini), (v_ini - 1));
  v_dolar numeric := coalesce((select nullif(replace(regexp_replace(valor, '[^0-9.,]', '', 'g'), ',', '.'), '')::numeric
                               from wa_config where chave = 'dolar_brl' limit 1), 5.97);
  t0 timestamptz; t1 timestamptz; a0 timestamptz; a1 timestamptz;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'sem_permissao';
  end if;
  t0 := v_ini::timestamp at time zone 'America/Sao_Paulo';
  t1 := (v_hoje + 1)::timestamp at time zone 'America/Sao_Paulo';
  a0 := v_ini_ant::timestamp at time zone 'America/Sao_Paulo';
  a1 := (v_fim_ant + 1)::timestamp at time zone 'America/Sao_Paulo';

  return (
    with p as (
      select pr.id, f.id fid, f.codigo
      from profiles pr
      left join wa_funcionarios f on f.profile_id = pr.id
      where pr.role in ('employee', 'manager', 'financeiro')
    )
    select jsonb_build_object(
      'de', v_ini, 'ate', v_hoje, 'de_ant', v_ini_ant, 'ate_ant', v_fim_ant,
      'pessoas', coalesce(jsonb_object_agg(p.id, jsonb_build_object(
        'vendas', case when p.fid is null then null else
          (select coalesce(sum(x.valor), 0) from public._portal_vendas(p.fid, p.codigo, t0, t1) x) end,
        'qtd', case when p.fid is null then null else
          (select count(*) from public._portal_vendas(p.fid, p.codigo, t0, t1) x) end,
        'vendas_ant', case when p.fid is null then null else
          (select coalesce(sum(x.valor), 0) from public._portal_vendas(p.fid, p.codigo, a0, a1) x) end,
        'custo_ia', case when p.codigo is null or p.codigo !~* '^W\d+$' then null else
          (select round(coalesce(sum(u.custo_usd), 0) * v_dolar, 2) from wa_ia_uso u
            where u.criado_em >= t0 and u.criado_em < t1
              and lower(u.tipo) like 'z' || lower(p.codigo) || '\_%') end,
        'ultima_venda', case when p.fid is null then null else
          (select max(l.pago_em) from wa_links l where l.funcionario_id = p.fid and l.status = 'pago') end,
        'ultimo_acesso', (select u.last_sign_in_at from auth.users u where u.id = p.id)
      )), '{}'::jsonb)
    ) from p
  );
end;
$$;
revoke execute on function public.portal_equipe_resumo() from anon, public;
grant execute on function public.portal_equipe_resumo() to authenticated;
