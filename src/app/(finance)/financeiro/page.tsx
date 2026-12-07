import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { resumoFaturamentoRecebido } from "@/lib/data/finance";
import { resumoDespesas } from "@/lib/data/despesas";
import { formatDateRangeBR, formatMonthLabel, monthRange, shiftMonths, shiftWeeks, weekRange } from "@/lib/finance-dates";
import { RegistrarDespesaButton } from "./despesas/registrar-despesa-button";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default async function ResumoFinanceiroPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; data?: string }>;
}) {
  const { periodo: periodoParam, data: dataParam } = await searchParams;
  const periodo = periodoParam === "semana" ? "semana" : "mes";
  const dataRef = dataParam ?? new Date().toISOString().slice(0, 10);

  const { start: inicio, end: fim } = periodo === "semana" ? weekRange(new Date(`${dataRef}T00:00:00`)) : monthRange(new Date(`${dataRef}T00:00:00`));

  const [{ faturamentoTotal, recebidoTotal }, { despesasPagas, contasAPagar }] = await Promise.all([
    resumoFaturamentoRecebido(inicio, fim),
    resumoDespesas(inicio, fim),
  ]);

  const label = periodo === "semana" ? formatDateRangeBR(inicio, fim) : formatMonthLabel(inicio);
  const anterior = periodo === "semana" ? shiftWeeks(dataRef, -1) : shiftMonths(dataRef, -1);
  const proximo = periodo === "semana" ? shiftWeeks(dataRef, 1) : shiftMonths(dataRef, 1);

  const query = (p: "semana" | "mes", d: string) => `/financeiro?periodo=${p}&data=${d}`;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Resumo"
        description="Faturamento, recebido e despesas da empresa, de olho rápido."
        action={
          <>
            <Link
              href="/financeiro/lancamento-semanal"
              className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground"
            >
              + Lançar faturamento semanal
            </Link>
            <RegistrarDespesaButton />
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="barra-vidro">
          <Link href={query("semana", dataRef)} className={periodo === "semana" ? "ativo" : ""}>
            Semana
          </Link>
          <Link href={query("mes", dataRef)} className={periodo === "mes" ? "ativo" : ""}>
            Mês
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link href={query(periodo, anterior)} className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
            ←
          </Link>
          <span className="min-w-[180px] text-center text-sm font-semibold text-foreground">{label}</span>
          <Link href={query(periodo, proximo)} className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
            →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-glass p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Faturamento total</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{formatCurrency(faturamentoTotal)}</p>
        </div>
        <div className="card-glass p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Valor recebido</p>
          <p className="mt-1 text-2xl font-bold text-green-400">{formatCurrency(recebidoTotal)}</p>
        </div>
        <div className="card-glass p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Despesas pagas</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{formatCurrency(despesasPagas)}</p>
        </div>
        <div className="card-glass p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Contas a pagar</p>
          <p className="mt-1 text-2xl font-bold text-amber-400">{formatCurrency(contasAPagar)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/financeiro/lancamentos" className="rounded-lg border border-border px-4 py-2.5 font-medium text-foreground hover:bg-surface-2">
          Ver lançamentos por funcionária →
        </Link>
        <Link href="/financeiro/despesas" className="rounded-lg border border-border px-4 py-2.5 font-medium text-foreground hover:bg-surface-2">
          Ver todas as despesas →
        </Link>
      </div>
    </div>
  );
}
