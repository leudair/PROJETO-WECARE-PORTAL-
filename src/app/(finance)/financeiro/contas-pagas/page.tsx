import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { listContasPagas } from "@/lib/data/contas-pagas";
import { shiftMonths } from "@/lib/finance-dates";
import { EnviarContaPagaButton } from "./enviar-conta-paga-button";
import { ContaPagaRow } from "./conta-paga-row";

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

function labelMes(mesChave: string) {
  const [ano, mes] = mesChave.split("-").map(Number);
  return `${MONTH_NAMES[mes - 1]} de ${ano}`;
}

export default async function ContasPagasPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const { mes: mesParam } = await searchParams;
  const mes = mesParam ?? new Date().toISOString().slice(0, 7);

  const contas = await listContasPagas(mes);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contas pagas"
        description="Guarde o comprovante (PDF ou foto) de cada conta paga no mês, sem precisar registrar como despesa."
        action={<EnviarContaPagaButton mesChave={mes} />}
      />

      <div className="flex items-center gap-2">
        <Link href={`?mes=${shiftMonths(mes, -1)}`} className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
          ←
        </Link>
        <span className="min-w-[160px] text-center text-sm font-semibold text-foreground">{labelMes(mes)}</span>
        <Link href={`?mes=${shiftMonths(mes, 1)}`} className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
          →
        </Link>
      </div>

      <div className="card-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-surface-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Arquivo</th>
                <th className="px-5 py-3">Data do pagamento</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {contas.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-muted">
                    Nenhum comprovante enviado nesse mês.
                  </td>
                </tr>
              )}
              {contas.map((conta) => (
                <ContaPagaRow key={conta.id} conta={conta} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
