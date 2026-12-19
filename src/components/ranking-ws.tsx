import Link from "next/link";
import type { VisaoGeral } from "@/lib/supabase/database.types";
import { EmployeesIcon } from "@/components/icons";

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function dataCurta(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

// Resultado de cada pessoa no ano: faturamento menos custos que ja estao no banco
// (custo operacional e anuncios dos fechamentos semanais + IA). Salario e rescisao
// ainda nao entram: o selo "parcial" deixa isso claro.
export function RankingWs({ dados, anos, hrefAno }: { dados: VisaoGeral; anos: number[]; hrefAno: (ano: number) => string }) {
  const linhas = dados.ranking;
  const total = linhas.reduce(
    (t, l) => ({
      fat: t.fat + Number(l.faturamento),
      op: t.op + Number(l.custo_operacional),
      an: t.an + Number(l.anuncios),
      ia: t.ia + Number(l.custo_ia),
      res: t.res + Number(l.resultado),
    }),
    { fat: 0, op: 0, an: 0, ia: 0, res: 0 },
  );
  const margemTotal = total.fat > 0 ? Math.round((total.res / total.fat) * 1000) / 10 : null;

  return (
    <div className="card-glass space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="icon-orb h-10 w-10 shrink-0 text-white">
            <EmployeesIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-foreground">Resultado por vendedora em {dados.ano}</h2>
            <p className="mt-0.5 text-xs text-muted">
              Fechamentos semanais do Financeiro · inclui quem saiu · resultado parcial: salário e rescisão ainda não lançados
            </p>
          </div>
        </div>
        {anos.length > 1 && (
          <nav className="barra-vidro">
            {anos.map((a) => (
              <Link key={a} href={hrefAno(a)} scroll={false} className={a === dados.ano ? "ativo" : ""}>
                {a}
              </Link>
            ))}
          </nav>
        )}
      </div>

      {linhas.length === 0 ? (
        <p className="text-sm text-muted">Nenhum fechamento semanal lançado em {dados.ano}.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="pb-2">#</th>
                <th className="pb-2">Vendedora</th>
                <th className="pb-2 text-right">Faturamento</th>
                <th className="pb-2 text-right">Custo operacional</th>
                <th className="pb-2 text-right">Anúncios</th>
                <th className="pb-2 text-right">IA</th>
                <th className="pb-2 text-right">Resultado</th>
                <th className="pb-2 text-right">Margem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {linhas.map((l, i) => {
                const positivo = Number(l.resultado) >= 0;
                return (
                  <tr key={`${l.nome}-${i}`} className={l.saiu ? "opacity-60" : ""}>
                    <td className="py-2.5 pr-2 tabular-nums text-muted">{i + 1}</td>
                    <td className="py-2.5">
                      <p className="font-semibold text-foreground">{l.nome}</p>
                      <p className="text-xs text-muted">
                        {l.saiu ? "Saiu · " : ""}
                        {l.semanas} semanas · {dataCurta(l.primeira)} a {dataCurta(l.ultima)}
                      </p>
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-foreground">{moeda(l.faturamento)}</td>
                    <td className="py-2.5 text-right tabular-nums text-muted">{moeda(l.custo_operacional)}</td>
                    <td className="py-2.5 text-right tabular-nums text-muted">{moeda(l.anuncios)}</td>
                    <td className="py-2.5 text-right tabular-nums text-muted">{moeda(l.custo_ia)}</td>
                    <td className={`py-2.5 text-right font-semibold tabular-nums ${positivo ? "text-green-400" : "text-red-400"}`}>
                      {moeda(l.resultado)}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-muted">
                      {l.margem === null ? "—" : `${Number(l.margem).toLocaleString("pt-BR")}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-border font-bold">
                <td />
                <td className="pt-3 text-foreground">Total</td>
                <td className="pt-3 text-right tabular-nums text-foreground">{moeda(total.fat)}</td>
                <td className="pt-3 text-right tabular-nums text-muted">{moeda(total.op)}</td>
                <td className="pt-3 text-right tabular-nums text-muted">{moeda(total.an)}</td>
                <td className="pt-3 text-right tabular-nums text-muted">{moeda(total.ia)}</td>
                <td className={`pt-3 text-right tabular-nums ${total.res >= 0 ? "text-green-400" : "text-red-400"}`}>{moeda(total.res)}</td>
                <td className="pt-3 text-right tabular-nums text-muted">
                  {margemTotal === null ? "—" : `${margemTotal.toLocaleString("pt-BR")}%`}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
