-- Analise de perfil do Instagram (portal): cada busca real na Apify fica guardada aqui.
-- Quem fez ve as proprias; CEO e gerente (is_admin) veem todas. So a funcao analise-perfil
-- (service role) grava; ninguem altera ou apaga pelo portal.
create table if not exists public.analises_perfil (
  id uuid primary key default gen_random_uuid(),
  criado_por uuid not null references public.profiles(id) on delete cascade,
  usuario text not null,
  perfil jsonb not null,          -- dados publicos resumidos do perfil
  reels jsonb not null default '[]'::jsonb,
  posts jsonb not null default '[]'::jsonb,
  resultado jsonb not null,       -- nota, pilares, recomendacoes, pacote
  custo_usd numeric,
  criado_em timestamptz not null default now()
);
create index if not exists analises_perfil_criado_por_idx on public.analises_perfil (criado_por, criado_em desc);
create index if not exists analises_perfil_usuario_idx on public.analises_perfil (lower(usuario), criado_em desc);

alter table public.analises_perfil enable row level security;
drop policy if exists analises_perfil_ler on public.analises_perfil;
create policy analises_perfil_ler on public.analises_perfil
  for select to authenticated
  using (criado_por = auth.uid() or public.is_admin());
