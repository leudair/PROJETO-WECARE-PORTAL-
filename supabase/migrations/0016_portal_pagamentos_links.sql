-- Pagamentos dos links que a vendedora pediu ao Financeiro (tabela wa_links).
-- Uma funcao so leitura: a vendedora ve os dela, o admin ve de qualquer uma.
-- Nada aqui altera dados.
--
-- Aprovados: links pagos no periodo (pela data do pagamento).
-- Nao aprovados: o cliente pediu o link e nao pagou. Ficam de fora:
--   - link ainda dentro do prazo (o cliente pode estar pagando);
--   - link trocado por outro que foi pago (mesmo cliente, mesma vendedora),
--     pra ninguem cobrar quem ja pagou;
--   - links repetidos do mesmo cliente: conta so o mais recente.

create or replace function public.portal_pagamentos_links(p_profile uuid, p_de date, p_ate date, p_limite int default 100)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_func bigint;
  v_ini timestamptz := (p_de::timestamp) at time zone 'America/Sao_Paulo';
  v_fim timestamptz := ((p_ate + 1)::timestamp) at time zone 'America/Sao_Paulo';
  v_lim int := least(greatest(coalesce(p_limite, 100), 1), 300);
begin
  if auth.uid() is null or (p_profile <> auth.uid() and not public.is_admin()) then
    raise exception 'sem_permissao';
  end if;

  select id into v_func from wa_funcionarios where profile_id = p_profile limit 1;
  if v_func is null then
    return null;
  end if;

  return (
    with pagos as (
      select l.id, l.cliente_telefone, coalesce(l.valor_pago, l.valor) as valor, l.pago_em, l.tipo
      from wa_links l
      where l.funcionario_id = v_func
        and l.pago_em is not null
        and l.pago_em >= v_ini and l.pago_em < v_fim
    ),
    abertos as (
      select l.id, l.cliente_telefone, l.valor, l.criado_em, l.status, l.tipo,
             (l.status = 'aguardando_pagamento' and coalesce(l.expira_em, l.criado_em + interval '2 days') > now()) as no_prazo
      from wa_links l
      where l.funcionario_id = v_func
        and l.pago_em is null
        and l.criado_em >= v_ini and l.criado_em < v_fim
        and not exists (
          select 1 from wa_links p
          where p.funcionario_id = l.funcionario_id
            and p.cliente_telefone is not null
            and p.cliente_telefone = l.cliente_telefone
            and p.pago_em is not null
            and p.criado_em >= l.criado_em - interval '2 hours'
        )
    ),
    nao_pagos as (
      select distinct on (coalesce(a.cliente_telefone, a.id::text))
             a.id, a.cliente_telefone, a.valor, a.criado_em, a.status, a.tipo
      from abertos a
      where not a.no_prazo
      order by coalesce(a.cliente_telefone, a.id::text), a.criado_em desc
    ),
    no_prazo as (
      select distinct on (coalesce(a.cliente_telefone, a.id::text)) a.id, a.valor
      from abertos a
      where a.no_prazo
      order by coalesce(a.cliente_telefone, a.id::text), a.criado_em desc
    )
    select jsonb_build_object(
      'aprovados_qtd', (select count(*) from pagos),
      'aprovados_valor', (select coalesce(sum(valor), 0) from pagos),
      'nao_aprovados_qtd', (select count(*) from nao_pagos),
      'nao_aprovados_valor', (select coalesce(sum(valor), 0) from nao_pagos),
      'aguardando_qtd', (select count(*) from no_prazo),
      'aguardando_valor', (select coalesce(sum(valor), 0) from no_prazo),
      'aprovados', coalesce((
        select jsonb_agg(x order by x.quando desc)
        from (select id, cliente_telefone, valor, pago_em as quando, tipo from pagos order by pago_em desc limit v_lim) x
      ), '[]'::jsonb),
      'nao_aprovados', coalesce((
        select jsonb_agg(x order by x.quando desc)
        from (select id, cliente_telefone, valor, criado_em as quando, tipo from nao_pagos order by criado_em desc limit v_lim) x
      ), '[]'::jsonb)
    )
  );
end;
$$;

revoke execute on function public.portal_pagamentos_links(uuid, date, date, int) from anon, public;
grant execute on function public.portal_pagamentos_links(uuid, date, date, int) to authenticated;
