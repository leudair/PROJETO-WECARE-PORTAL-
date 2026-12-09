import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { listWeekEntriesForBulk } from "@/lib/data/finance";
import { formatDateRangeBR, previousWeekRange, shiftWeeks, weekRange } from "@/lib/finance-dates";
import { BulkEntryTable } from "./bulk-entry-table";

const inputClass = "rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-foreground outline-none focus:border-primary";

// Periodo aceita qualquer intervalo de datas (nao so semana inteira), pra
// dar pra fechar por exemplo so do dia 1 ao 5 de um mes, sem misturar com
// dias do mes anterior. "inicio" sozinho ainda cai na semana cheia de
// segunda a sabado (compatibilidade com o padrao de sempre).
export default async function LancamentoSemanalPage({ searchParams }: { searchParams: Promise<{ inicio?: string; fim?: string }> }) {
  const { inicio, fim } = await searchParams;
  const weekStartDate = inicio ?? previousWeekRange().start;
  const weekEndDate = fim ?? weekRange(new Date(`${weekStartDate}T00:00:00`)).end;

  const linhas = await listWeekEntriesForBulk(weekStartDate);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lançamento semanal"
        description="Uma tela só, com todas as funcionárias — sem abrir ficha por ficha."
      />

      <div className="flex flex-wrap items-end gap-3">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">Início do período</label>
            <input type="date" name="inicio" defaultValue={weekStartDate} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">Fim do período</label>
            <input type="date" name="fim" defaultValue={weekEndDate} className={inputClass} />
          </div>
          <button type="submit" className="rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-surface-2">
            Carregar período
          </button>
        </form>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href={`/financeiro/lancamento-semanal?inicio=${shiftWeeks(weekStartDate, -1)}&fim=${shiftWeeks(weekEndDate, -1)}`}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2"
        >
          ← 7 dias antes
        </Link>
        <span className="min-w-[160px] text-center text-sm font-semibold text-foreground">{formatDateRangeBR(weekStartDate, weekEndDate)}</span>
        <Link
          href={`/financeiro/lancamento-semanal?inicio=${shiftWeeks(weekStartDate, 1)}&fim=${shiftWeeks(weekEndDate, 1)}`}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2"
        >
          7 dias depois →
        </Link>
      </div>

      <BulkEntryTable weekStartDate={weekStartDate} weekEndDate={weekEndDate} linhasIniciais={linhas} />
    </div>
  );
}
