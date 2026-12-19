import type { AnalisePerfilDados, AnaliseResultado, AnaliseReels } from "@/lib/supabase/database.types";

const OURO = "#D8AE5C";
const COR = { bom: "#4CC26B", medio: "#E8B73A", ruim: "#E5484D" } as const;
const n = (v: number | null | undefined) => (v === null || v === undefined ? "—" : Math.round(v).toLocaleString("pt-BR"));
const pct = (v: number | null | undefined) => (v === null || v === undefined ? "—" : `${v.toFixed(1).replace(".", ",")}%`);
const dataBr = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" });

function Anel({ nota }: { nota: number }) {
  const r = 52, c = 2 * Math.PI * r;
  const cor = nota >= 75 ? COR.bom : nota >= 50 ? COR.medio : COR.ruim;
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0">
      <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="10" />
      <circle
        cx="60" cy="60" r={r} fill="none" stroke={cor} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${(c * nota) / 100} ${c}`} transform="rotate(-90 60 60)"
      />
      <text x="60" y="62" textAnchor="middle" fontSize="34" fontWeight="800" fill="currentColor">{nota}</text>
      <text x="60" y="82" textAnchor="middle" fontSize="11" fill="currentColor" opacity="0.6">de 100</text>
    </svg>
  );
}

function ReelsCard({ titulo, r }: { titulo: string; r: AnaliseReels }) {
  return (
    <div className="rounded-xl border border-border bg-surface-2/50 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{titulo}</p>
      <p className="mt-1 text-2xl font-extrabold text-foreground">{n(r.views)} <span className="text-sm font-semibold text-muted">visualizações</span></p>
      <p className="mt-1 text-xs text-muted">
        {n(r.curtidas)} curtidas · {n(r.comentarios)} comentários{r.data ? ` · ${dataBr(r.data)}` : ""}
      </p>
      {r.legenda && <p className="mt-2 line-clamp-2 text-xs text-muted">“{r.legenda}”</p>}
      {r.url && (
        <a href={r.url} target="_blank" rel="noopener noreferrer" className="no-print mt-2 inline-block text-xs font-semibold text-primary hover:underline">
          Ver no Instagram
        </a>
      )}
    </div>
  );
}

function Delta({ atual, antes, sufixo = "" }: { atual: number | null; antes: number | null; sufixo?: string }) {
  if (atual === null || antes === null) return <span className="text-muted">—</span>;
  const d = atual - antes;
  const cor = d > 0 ? "text-emerald-400" : d < 0 ? "text-red-400" : "text-muted";
  return (
    <span className={`font-bold ${cor}`}>
      {d > 0 ? "+" : ""}
      {sufixo ? d.toFixed(1).replace(".", ",") : Math.round(d).toLocaleString("pt-BR")}
      {sufixo}
    </span>
  );
}

export function Relatorio({
  perfil,
  res,
  criadoEm,
  comPacote,
  anterior,
}: {
  perfil: AnalisePerfilDados;
  res: AnaliseResultado;
  criadoEm: string;
  comPacote: boolean;
  anterior?: { resultado: AnaliseResultado; criado_em: string } | null;
}) {
  return (
    <div className="space-y-6">
      {/* Cabecalho: perfil + nota */}
      <section className="card-glass relative overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, transparent, ${OURO}, transparent)` }} />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Anel nota={res.nota} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{ color: OURO }}>Análise de perfil · WeCare</p>
            <h2 className="mt-1 truncate text-2xl font-extrabold text-foreground">@{perfil.username}</h2>
            {perfil.nome && <p className="text-sm text-muted">{perfil.nome}{perfil.categoria ? ` · ${perfil.categoria}` : ""}</p>}
            <p className="mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold" style={{ background: "rgba(216,174,92,.15)", color: OURO }}>{res.nivel}</p>
            <p className="mt-2 text-xs text-muted">Dados públicos do Instagram de {dataBr(criadoEm)}.</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Seguidores", n(res.numeros.seguidores)],
            ["Média por Reels", n(res.numeros.media_views)],
            ["Alcance dos Reels", pct(res.numeros.alcance_pct)],
            ["Engajamento", pct(res.numeros.engajamento_pct)],
          ].map(([rotulo, valor]) => (
            <div key={rotulo} className="rounded-xl bg-surface-2/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{rotulo}</p>
              <p className="mt-1 text-xl font-extrabold text-foreground">{valor}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Antes e depois */}
      {anterior && (
        <section className="card-glass p-6">
          <h3 className="text-sm font-bold text-foreground">Antes e depois</h3>
          <p className="text-xs text-muted">Comparado com a análise de {dataBr(anterior.criado_em)}.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="rounded-xl bg-surface-2/60 p-3"><p className="text-xs text-muted">Nota</p><Delta atual={res.nota} antes={anterior.resultado.nota} /></div>
            <div className="rounded-xl bg-surface-2/60 p-3"><p className="text-xs text-muted">Seguidores</p><Delta atual={res.numeros.seguidores} antes={anterior.resultado.numeros.seguidores} /></div>
            <div className="rounded-xl bg-surface-2/60 p-3"><p className="text-xs text-muted">Média por Reels</p><Delta atual={res.numeros.media_views} antes={anterior.resultado.numeros.media_views} /></div>
            <div className="rounded-xl bg-surface-2/60 p-3"><p className="text-xs text-muted">Engajamento</p><Delta atual={res.numeros.engajamento_pct} antes={anterior.resultado.numeros.engajamento_pct} sufixo=" p.p." /></div>
          </div>
        </section>
      )}

      {/* 5 pilares */}
      <section className="card-glass p-6">
        <h3 className="text-sm font-bold text-foreground">Os 5 pilares do perfil</h3>
        <div className="mt-4 space-y-4">
          {res.pilares.map((p) => (
            <div key={p.id}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-semibold text-foreground">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: COR[p.status] }} />
                  {p.nome}
                </span>
                <span className="font-bold text-foreground">{p.nota}<span className="text-muted">/{p.max}</span></span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full" style={{ width: `${(p.nota / p.max) * 100}%`, background: COR[p.status] }} />
              </div>
              <p className="mt-1 text-xs text-muted">{p.resumo}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Melhor e pior Reels */}
      {(res.melhor || res.pior) && (
        <section className="grid gap-4 sm:grid-cols-2">
          {res.melhor && <ReelsCard titulo="Reels que mais performou" r={res.melhor} />}
          {res.pior && <ReelsCard titulo="Reels que menos performou" r={res.pior} />}
        </section>
      )}

      {/* Recomendacoes */}
      {res.recomendacoes.length > 0 && (
        <section className="card-glass p-6">
          <h3 className="text-sm font-bold text-foreground">O que trabalhar no perfil</h3>
          <ol className="mt-4 space-y-4">
            {res.recomendacoes.map((r, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-black" style={{ background: OURO }}>{i + 1}</span>
                <div>
                  <p className="font-semibold text-foreground">{r.titulo}</p>
                  <p className="text-sm text-muted">{r.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Pacote */}
      {comPacote && (
        <section className="relative overflow-hidden rounded-2xl p-6 text-white" style={{ background: "linear-gradient(135deg,#1a1408,#0b0b0b 60%)", border: `1px solid ${OURO}55` }}>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{ color: OURO }}>Recomendado para o seu perfil</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <p className="text-2xl font-extrabold">{res.pacote.nome}</p>
            <p className="text-3xl font-extrabold" style={{ color: OURO }}>R$ {res.pacote.preco},00</p>
          </div>
          <p className="mt-2 text-sm text-white/70">
            Engajamento dividido nas suas próximas {res.pacote.publicacoes} publicações
            {res.pacote.views_depois !== null ? `: de ${n(res.numeros.media_views)} para cerca de ${n(res.pacote.views_depois)} visualizações por Reels.` : "."}
          </p>
          <p className="mt-3 text-[11px] text-white/50">Agência WeCare · 10 anos de mercado · CNPJ 26.356.036/0001-04</p>
        </section>
      )}
    </div>
  );
}
