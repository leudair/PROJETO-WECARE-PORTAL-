import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { listWeekEntriesForBulk } from "@/lib/data/finance";
import { formatDateRangeBR, previousWeekRange, shiftWeeks, weekRange } from "@/lib/finance-dates";
import { BulkEntryTable } from "./bulk-entry-table";

export default async function LancamentoSemanalPage({ searchParams }: { searchParams: Promise<{ semana?: string }> }) {
  const { semana } = await searchParams;
  const weekStartDate = semana ?? previousWeekRange().start;
  const { end: weekEndDate } = weekRange(new Date(`${weekStartDate}T00:00:00`));

  const linhas = await listWeekEntriesForBulk(weekStartDate);

  return (
    <div className="space-y-6">
      <Link href="/financeiro" className="text-xs text-muted hover:text-foreground">
        ← Voltar ao resumo
      </Link>
      <PageHeader
        title="Lançamento semanal"
        description="Uma tela só, com todas as funcionárias — sem abrir ficha por ficha."
      />

      <div className="flex items-center gap-2">
        <Link
          href={`/financeiro/lancamento-semanal?semana=${shiftWeeks(weekStartDate, -1)}`}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2"
        >
          ← semana anterior
        </Link>
        <span className="min-w-[160px] text-center text-sm font-semibold text-foreground">{formatDateRangeBR(weekStartDate, weekEndDate)}</span>
        <Link
          href={`/financeiro/lancamento-semanal?semana=${shiftWeeks(weekStartDate, 1)}`}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2"
        >
          próxima semana →
        </Link>
      </div>

      <BulkEntryTable weekStartDate={weekStartDate} weekEndDate={weekEndDate} linhasIniciais={linhas} />
    </div>
  );
}
