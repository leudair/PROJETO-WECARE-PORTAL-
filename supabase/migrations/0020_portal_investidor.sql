-- Area do Investidor (19/12/2026). So o CEO (role = 'admin'; gerente NAO ve).
-- O conteudo do plano de investimento (divisao do aporte, cenarios, pontos em aberto) fica
-- na tabela investidor_config, NAO no codigo: o repositorio e publico.
create table if not exists public.investidor_config (
  chave text primary key,
  dados jsonb not null,
  atualizado_em timestamptz not null default now()
);
alter table public.investidor_config enable row level security;
-- sem policies: so funcoes security definer leem
revoke all on public.investidor_config from anon, authenticated;

create or replace function public.portal_eh_ceo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- Plano + os "5 numeros toda segunda" da ultima semana fechada (segunda a domingo).
create or replace function public.portal_investidor()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  -- segunda-feira da semana passada (semana fechada)
  v_seg date := (date_trunc('week', v_hoje::timestamp)::date - 7);
begin
  if auth.uid() is null or not public.portal_eh_ceo() then
    raise exception 'sem_permissao';
  end if;

  return (
    with semanas(nome, de) as (
      values ('ultima', v_seg), ('anterior', v_seg - 7)
    ), pagos as (
      select s.nome, l.pago_em, coalesce(l.valor_pago, l.valor) valor, public.portal_chave_tel(l.cliente_telefone) cli
      from semanas s
      join wa_links l on l.status = 'pago'
        and l.pago_em >= (s.de::timestamp at time zone 'America/Sao_Paulo')
        and l.pago_em < ((s.de + 7)::timestamp at time zone 'America/Sao_Paulo')
    ), clientes as (
      select p.nome, p.cli,
             exists (select 1 from wa_links o
                     where o.status = 'pago'
                       and o.pago_em < (s.de::timestamp at time zone 'America/Sao_Paulo')
                       and public.portal_chave_tel(o.cliente_telefone) = p.cli) recompra
      from (select distinct nome, cli from pagos where cli is not null) p
      join semanas s using (nome)
    ), numeros as (
      select s.nome, s.de,
             (select coalesce(sum(valor), 0) from pagos p where p.nome = s.nome) faturamento,
             (select count(*) from pagos p where p.nome = s.nome) vendas,
             (select count(*) from clientes c where c.nome = s.nome) clientes,
             (select count(*) filter (where recompra) from clientes c where c.nome = s.nome) recompraram,
             (select sum(e.custo_anuncios) from financial_entries e
               where e.status = 'confirmado' and e.week_start_date = s.de) anuncios
      from semanas s
    )
    select jsonb_build_object(
      'hoje', v_hoje,
      'base_recompra_desde', (select min(pago_em)::date from wa_links where status = 'pago'),
      'semanas', (select jsonb_object_agg(nome, jsonb_build_object(
          'de', de, 'ate', de + 6,
          'faturamento', faturamento,
          'vendas', vendas,
          'clientes', clientes,
          'recompra_pct', case when clientes > 0 then round(recompraram::numeric / clientes * 100, 1) end,
          -- menos de R$ 1 lancado = anuncio nao lancado no fechamento
          'anuncios', case when coalesce(anuncios, 0) >= 1 then anuncios end,
          'retorno_anuncio', case when coalesce(anuncios, 0) >= 1 then round(faturamento / anuncios, 2) end,
          'saldo_contas', null
        )) from numeros),
      'plano', (select dados from investidor_config where chave = 'plano')
    )
  );
end;
$$;
revoke execute on function public.portal_investidor() from anon, public;
grant execute on function public.portal_investidor() to authenticated;
revoke execute on function public.portal_eh_ceo() from anon, public;
grant execute on function public.portal_eh_ceo() to authenticated;
