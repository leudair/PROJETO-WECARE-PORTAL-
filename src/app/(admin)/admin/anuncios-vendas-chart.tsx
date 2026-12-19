"use client";

import { Bar, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import { MessagesIcon } from "@/components/icons";

export interface AnunciosVendasMes {
  mes: string; // YYYY-MM
  faturamento: number;
  anuncios: number;
}

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function retorno(fat: number, an: number) {
  return an > 0 ? fat / an : null;
}

function Dica({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as AnunciosVendasMes & { label: string };
  const r = retorno(p.faturamento, p.anuncios);
  return (
    <div className="card-glass px-3 py-2 text-xs">
      <p className="text-muted">{p.label}</p>
      <p className="mt-0.5 font-bold text-foreground">Faturamento: {moeda(p.faturamento)}</p>
      <p className="text-amber-300">Anúncios: {moeda(p.anuncios)}</p>
      <p className="text-muted">{r === null ? "Sem anúncio lançado" : `Cada R$ 1 em anúncio virou R$ ${r.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`}</p>
    </div>
  );
}

// Trafego pago x vendas no ano. Os anuncios vem do fechamento semanal do Financeiro
// (campo "custo de anuncios"): mes sem lancamento aparece como zero.
export function AnunciosVendasChart({ ano, data }: { ano: number; data: AnunciosVendasMes[] }) {
  const pontos = data.map((d) => ({ ...d, label: `${MESES[Number(d.mes.slice(5, 7)) - 1]}/${String(ano).slice(2)}` }));
  const totFat = data.reduce((s, d) => s + d.faturamento, 0);
  const totAn = data.reduce((s, d) => s + d.anuncios, 0);
  const r = retorno(totFat, totAn);

  return (
    <div className="card-glass p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="icon-orb h-10 w-10 shrink-0 text-white">
            <MessagesIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-foreground">Anúncios × vendas em {ano}</h2>
            <p className="mt-0.5 text-xs text-muted">Barras: faturamento do mês · linha: valor investido em anúncios (lançado no fechamento semanal)</p>
          </div>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Investido</p>
            <p className="text-xl font-bold tabular-nums text-amber-300">{moeda(totAn)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Retorno por R$ 1</p>
            <p className="text-xl font-bold tabular-nums text-foreground">
              {r === null ? "—" : `R$ ${r.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={pontos} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="barraFat" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f06478" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#b3263d" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
            <YAxis yAxisId="fat" hide domain={[0, (max: number) => max * 1.15]} />
            <YAxis yAxisId="an" hide orientation="right" domain={[0, (max: number) => Math.max(max * 1.3, 1)]} />
            <Tooltip content={Dica} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
            <Bar yAxisId="fat" dataKey="faturamento" fill="url(#barraFat)" radius={[6, 6, 0, 0]} maxBarSize={44} />
            <Line yAxisId="an" type="monotone" dataKey="anuncios" stroke="#e6c15a" strokeWidth={2.5} dot={{ r: 3, fill: "#e6c15a" }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {totAn === 0 && (
        <p className="mt-3 text-xs text-amber-300">Nenhum valor de anúncio lançado nos fechamentos deste ano.</p>
      )}
    </div>
  );
}
