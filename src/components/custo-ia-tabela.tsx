import Link from "next/link";
import type { CustoIa } from "@/lib/supabase/database.types";

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataCurta(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

// Cor da porcentagem: ate 5% do faturamento e saudavel, ate 10% atencao, acima disso caro.
function corPct(p: number | null) {
  if (p === null) return "text-muted";
  if (p <= 5) return "text-green-400";
  if (p <= 10) return "text-amber-400";
  return "text-red-400";
}

// So CEO: quanto a IA (tokens) custou por vendedora e quanto isso pesa no faturamento dela.
export function CustoIaTabela({
  dados,
  periodoAtivo,
  extraQuery = "",
}: {
  dados: CustoIa;
  periodoAtivo: "semana" | "mes";
  extraQuery?: string;
}) {
  const total = dados.linhas.reduce(
    (t, l) => ({ fat: t.fat + Number(l.faturamento), brl: t.brl + Number(l.custo_brl), usd: t.usd + Number(l.custo_usd) }),
    { fat: 0, brl: 0, usd: 0 },
  );
  const pctTotal = total.fat > 0 ? Math.round((total.brl / total.fat) * 1000) / 10 : null;

  return (
    <div className="card-glass space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">Custo de IA por vendedora</h2>
          <p className="text-xs text-muted">
            {dataCurta(dados.de)} a {dataCurta(dados.ate)} · dólar a {moeda(dados.dolar)} com IOF · tokens das IAs do WhatsApp e da IA WeCare
          </p>
        </div>
        <nav className="barra-vidro">
          <Link href={`?ia=semana${extraQuery}`} scroll={false} className={periodoAtivo === "semana" ? "ativo" : ""}>
            Últimos 7 dias
          </Link>
          <Link href={`?ia=mes${extraQuery}`} scroll={false} className={periodoAtivo === "mes" ? "ativo" : ""}>
            Este mês
          </Link>
        </nav>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="text-left text-xs text-muted">
            <tr>
              <th className="pb-2">Vendedora</th>
              <th className="pb-2 text-right">Faturamento</th>
              <th className="pb-2 text-right">Custo de IA</th>
              <th className="pb-2 text-right">% do faturamento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {dados.linhas.map((l) => (
              <tr key={l.codigo}>
                <td className="py-2 font-medium text-foreground">
                  {l.codigo === "CEO" ? l.nome : `${l.codigo} · ${l.nome}`}
                </td>
                <td className="py-2 text-right tabular-nums">{moeda(l.faturamento)}</td>
                <td className="py-2 text-right tabular-nums">
                  {moeda(l.custo_brl)} <span className="text-xs text-muted">(US$ {Number(l.custo_usd).toFixed(2)})</span>
                </td>
                <td className={`py-2 text-right font-semibold tabular-nums ${corPct(l.pct)}`}>
                  {l.pct === null ? (Number(l.custo_brl) > 0 ? "sem venda" : "—") : `${l.pct.toLocaleString("pt-BR")}%`}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-border font-bold text-foreground">
              <td className="pt-2">Total</td>
              <td className="pt-2 text-right tabular-nums">{moeda(total.fat)}</td>
              <td className="pt-2 text-right tabular-nums">
                {moeda(total.brl)} <span className="text-xs font-normal text-muted">(US$ {total.usd.toFixed(2)})</span>
              </td>
              <td className={`pt-2 text-right tabular-nums ${corPct(pctTotal)}`}>
                {pctTotal === null ? "—" : `${pctTotal.toLocaleString("pt-BR")}%`}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-muted">
        Verde até 5% do faturamento, amarelo até 10%, vermelho acima. “CEO / Empresa” = números principais (z, 0251, 6235) e o que não é de
        nenhuma vendedora. A mensalidade fixa dos assentos do Claude não entra.
      </p>
    </div>
  );
}
