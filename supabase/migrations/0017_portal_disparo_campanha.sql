-- Quadro do disparo de campanha no Telegram (cards que nao sao os lembretes do portal).
-- So leitura e so admin: mostra, para uma vendedora, quantos contatos da agenda ja
-- receberam card, quantos faltam (Brasil, EUA/Canada, outros) e se ela esta chamando.
-- Nada aqui altera dados.

create or replace function public.portal_disparo_campanha(p_codigo text)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_func bigint;
  v_numero text;
  v_inicio_hoje timestamptz := ((now() at time zone 'America/Sao_Paulo')::date)::timestamp at time zone 'America/Sao_Paulo';
  v_res jsonb;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'sem_permissao';
  end if;

  select id into v_func from wa_funcionarios where upper(codigo) = upper(p_codigo) limit 1;
  if v_func is null then
    return null;
  end if;

  select regexp_replace(valor, '\D', '', 'g') into v_numero
  from wa_config where chave = 'z' || lower(p_codigo) || '_numero' limit 1;

  with enviados as (
    select distinct regexp_replace(cliente_telefone, '\D', '', 'g') f
    from telegram_lembretes
    where funcionario_id = v_func and status in ('enviado', 'agendado')
  ), agenda as (
    select distinct on (regexp_replace(coalesce(phone, ''), '\D', '', 'g'))
           regexp_replace(coalesce(phone, ''), '\D', '', 'g') f
    from zapi_contatos
    where numero_wecare = v_numero
    order by regexp_replace(coalesce(phone, ''), '\D', '', 'g'), coletado_em desc
  ), c as (
    select f,
           case when f like '55%' and length(f) between 12 and 13 then 'brasil'
                when f like '1%' and length(f) = 11 then 'eua'
                else 'outros' end pais,
           f in (select f from enviados) enviado
    from agenda where f <> ''
  )
  select jsonb_build_object(
    'agenda_total', count(*),
    'brasil', jsonb_build_object('total', count(*) filter (where pais = 'brasil'),
                                 'enviados', count(*) filter (where pais = 'brasil' and enviado),
                                 'faltam', count(*) filter (where pais = 'brasil' and not enviado)),
    'eua', jsonb_build_object('total', count(*) filter (where pais = 'eua'),
                              'enviados', count(*) filter (where pais = 'eua' and enviado),
                              'faltam', count(*) filter (where pais = 'eua' and not enviado)),
    'outros', jsonb_build_object('total', count(*) filter (where pais = 'outros'),
                                 'enviados', count(*) filter (where pais = 'outros' and enviado),
                                 'faltam', count(*) filter (where pais = 'outros' and not enviado))
  ) into v_res from c;

  return v_res || (
    select jsonb_build_object(
      'cards', count(*),
      'na_fila', count(*) filter (where t.status = 'agendado'),
      'enviados', count(*) filter (where t.status = 'enviado'),
      'enviados_hoje', count(*) filter (where t.status = 'enviado' and t.enviado_em >= v_inicio_hoje),
      'abertos', count(*) filter (where t.aberto_em is not null),
      'chamados', count(*) filter (where t.resultado = 'chamei'),
      'chamados_hoje', count(*) filter (where t.resultado = 'chamei' and t.confirmado_em >= v_inicio_hoje),
      'nao_conseguiu', count(*) filter (where t.resultado = 'nao_consegui'),
      'sem_acao', count(*) filter (where t.status = 'enviado' and t.confirmado_em is null),
      'ultimo_envio', max(t.enviado_em)
    )
    from telegram_lembretes t
    where t.funcionario_id = v_func and t.texto_original is distinct from 'portal'
  );
end;
$$;

revoke execute on function public.portal_disparo_campanha(text) from anon, public;
grant execute on function public.portal_disparo_campanha(text) to authenticated;
