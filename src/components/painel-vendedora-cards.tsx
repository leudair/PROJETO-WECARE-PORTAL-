import type { MetricasPeriodo, PainelVendedora } from "@/lib/supabase/database.types";

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataCurta(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

// Variacao contra as mesmas datas do mes anterior. null = sem base para comparar.
function variacao(atual: number, anterior: number): number | null {
  if (!anterior) return atual > 0 ? null : 0;
  return Math.round(((atual - anterior) / anterior) * 100);
}

function Selo({ pct, semBase }: { pct: number | null; semBase: string }) {
  if (pct === null) return <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-muted">{semBase}</span>;
  const cor = pct > 0 ? "bg-green-500/15 text-green-400" : pct < 0 ? "bg-red-500/15 text-red-400" : "bg-white/10 text-muted";
  const seta = pct > 0 ? "▲" : pct < 0 ? "▼" : "=";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${cor}`}>
      {seta} {pct > 0 ? "+" : ""}
      {pct}%
    </span>
  );
}

function Quadro({
  titulo,
  valor,
  detalhe,
  pct,
  destaque,
}: {
  titulo: string;
  valor: string;
  detalhe: string;
  pct?: number | null;
  destaque?: "bom" | "ruim";
}) {
  const cor = destaque === "bom" ? "text-green-400" : destaque === "ruim" ? "text-red-400" : "text-foreground";
  return (
    <div className="card-glass flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{titulo}</p>
        {pct !== undefined && <Selo pct={pct} semBase="novo" />}
      </div>
      <p className={`mt-2 text-2xl font-bold tabular-nums ${cor}`}>{valor}</p>
      <p className="mt-1 text-xs text-muted">{detalhe}</p>
    </div>
  );
}

function ticket(m: MetricasPeriodo) {
  return m.vendas_qtd > 0 ? m.vendas_valor / m.vendas_qtd : 0;
}

function origemLegivel(o: string) {
  if (o === "portal") return "lembretes do portal";
  return o.replace(/^minhas-vendas:\s*/, "minhas vendas · ").replace(/^links-nao-pagos:\s*/, "links não pagos · ");
}

// Quadros do topo do painel da vendedora. Cada numero tem a comparacao com as
// mesmas datas do mes anterior, em verde (melhor) ou vermelho (pior), para ela
// enxergar o proprio desempenho.
export function PainelVendedoraCards({ painel }: { painel: PainelVendedora }) {
  const a = painel.atual;
  const b = painel.anterior;
  const pctVendas = variacao(a.vendas_valor, b.vendas_valor);
  const pctTicket = variacao(ticket(a), ticket(b));
  const comparando = `contra ${dataCurta(b.de)}${b.de === b.ate ? "" : ` a ${dataCurta(b.ate)}`}`;
  const origens = painel.origens.slice(0, 2).map((o) => `${o.qtd} ${origemLegivel(o.origem)}`);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Quadro
          titulo="Vendas"
          valor={moeda(a.vendas_valor)}
          detalhe={`${a.vendas_qtd} ${a.vendas_qtd === 1 ? "venda" : "vendas"} · mês anterior ${moeda(b.vendas_valor)} (${b.vendas_qtd})`}
          pct={pctVendas}
          destaque={pctVendas === null ? undefined : pctVendas > 0 ? "bom" : pctVendas < 0 ? "ruim" : undefined}
        />
        <Quadro
          titulo="Ticket médio"
          valor={a.vendas_qtd > 0 ? moeda(ticket(a)) : "—"}
          detalhe={`Mês anterior ${b.vendas_qtd > 0 ? moeda(ticket(b)) : "—"}`}
          pct={a.vendas_qtd > 0 ? pctTicket : undefined}
        />
        <Quadro
          titulo="Disparos no Telegram"
          valor={String(a.tg_enviados)}
          detalhe={a.tg_enviados > 0 ? `Cards recebidos · ${origens.join(" · ")}` : "Nenhum card recebido no período"}
          pct={variacao(a.tg_enviados, b.tg_enviados)}
        />
        <Quadro
          titulo="Pessoas contatadas"
          valor={String(a.tg_chamei)}
          detalhe={`Marcou “Já chamei” · abriu o WhatsApp ${a.tg_abriram} · não conseguiu ${a.tg_nao_consegui}`}
          pct={variacao(a.tg_chamei, b.tg_chamei)}
        />
        <Quadro
          titulo="Vendas na loja"
          valor={String(a.loja_qtd)}
          detalhe={`${moeda(a.loja_valor)} · mês anterior ${b.loja_qtd}`}
          pct={variacao(a.loja_qtd, b.loja_qtd)}
        />
        <Quadro
          titulo="Vendas pela IA WeCare"
          valor={String(a.ia_qtd)}
          detalhe={`${moeda(a.ia_valor)} · mês anterior ${b.ia_qtd}`}
          pct={variacao(a.ia_qtd, b.ia_qtd)}
        />
      </div>
      <p className="text-xs text-muted">
        Porcentagens: {dataCurta(a.de)}
        {a.de === a.ate ? "" : ` a ${dataCurta(a.ate)}`} {comparando} (mesmas datas do mês anterior). Vendas = Financeiro + loja + IA WeCare.
      </p>
    </div>
  );
}
