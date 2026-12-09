import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { garantirDespesasDoMes, listDespesas, listDespesasFixas } from "@/lib/data/despesas";
import { shiftMonths } from "@/lib/finance-dates";
import { DESPESA_CATEGORIAS } from "@/lib/despesas-categorias";
import { RegistrarDespesaButton } from "./registrar-despesa-button";
import { DespesaRow } from "./despesa-row";
import { DespesasFixasSection } from "./despesas-fixas-section";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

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

export default async function DespesasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; status?: string; categoria?: string }>;
}) {
  const { mes: mesParam, status: statusParam, categoria } = await searchParams;
  const mes = mesParam ?? new Date().toISOString().slice(0, 7);
  const status = statusParam === "a_pagar" || statusParam === "pago" ? statusParam : undefined;

  // So gera as ocorrencias do mes que a tela esta mostrando (nunca de meses
  // passados, que ja fecharam, nem de todos de uma vez).
  await garantirDespesasDoMes(mes);

  // Busca sempre o mes inteiro (sem filtrar por categoria) pra poder montar
  // o total de cada "pasta" — o filtro por categoria vira so um recorte do
  // mesmo resultado, sem precisar de uma segunda consulta.
  const [despesasDoMes, fixas] = await Promise.all([listDespesas({ mes, status }), listDespesasFixas()]);
  const despesas = categoria ? despesasDoMes.filter((d) => d.categoria === categoria) : despesasDoMes;

  const totalPago = despesas.filter((d) => d.status === "pago").reduce((s, d) => s + d.valor, 0);
  const totalAPagar = despesas.filter((d) => d.status === "a_pagar").reduce((s, d) => s + d.valor, 0);

  const porCategoria = new Map<string, { total: number; qtd: number }>();
  for (const d of despesasDoMes) {
    const acc = porCategoria.get(d.categoria) ?? { total: 0, qtd: 0 };
    acc.total += d.valor;
    acc.qtd += 1;
    porCategoria.set(d.categoria, acc);
  }

  const query = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    params.set("mes", mes);
    if (status) params.set("status", status);
    if (categoria) params.set("categoria", categoria);
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "") params.delete(k);
      else params.set(k, v);
    }
    return `?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Despesas" description="Custos e pagamentos da empresa, do café ao aluguel." action={<RegistrarDespesaButton />} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link href={query({ mes: shiftMonths(mes, -1) })} className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
            ←
          </Link>
          <span className="min-w-[160px] text-center text-sm font-semibold text-foreground">{labelMes(mes)}</span>
          <Link href={query({ mes: shiftMonths(mes, 1) })} className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
            →
          </Link>
        </div>

        <nav className="barra-vidro">
          <Link href={query({ status: undefined })} className={!status ? "ativo" : ""}>
            Todas
          </Link>
          <Link href={query({ status: "a_pagar" })} className={status === "a_pagar" ? "ativo" : ""}>
            A pagar
          </Link>
          <Link href={query({ status: "pago" })} className={status === "pago" ? "ativo" : ""}>
            Pago
          </Link>
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card-glass p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Pago no mês{categoria ? ` · ${categoria}` : ""}</p>
          <p className="mt-1 text-2xl font-bold text-green-400">{formatCurrency(totalPago)}</p>
        </div>
        <div className="card-glass p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">A pagar no mês{categoria ? ` · ${categoria}` : ""}</p>
          <p className="mt-1 text-2xl font-bold text-amber-400">{formatCurrency(totalAPagar)}</p>
        </div>
      </div>

      {!categoria ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DESPESA_CATEGORIAS.map((c) => {
            const resumo = porCategoria.get(c);
            return (
              <Link
                key={c}
                href={query({ categoria: c })}
                className="card-glass flex items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">📁</span>
                  <div>
                    <p className="font-semibold text-foreground">{c}</p>
                    <p className="text-xs text-muted">
                      {resumo?.qtd ?? 0} despesa{resumo?.qtd === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <p className="shrink-0 text-sm font-semibold text-foreground">{formatCurrency(resumo?.total ?? 0)}</p>
              </Link>
            );
          })}
        </div>
      ) : (
        <>
          <Link href={query({ categoria: undefined })} className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            ← Todas as categorias
          </Link>

          <div className="card-glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-surface-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3">Descrição</th>
                    <th className="px-5 py-3">Categoria</th>
                    <th className="px-5 py-3 text-right">Valor</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Data</th>
                    <th className="px-5 py-3">Comprovante</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {despesas.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-muted">
                        Nenhuma despesa nesse filtro.
                      </td>
                    </tr>
                  )}
                  {despesas.map((despesa) => (
                    <DespesaRow key={despesa.id} despesa={despesa} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <DespesasFixasSection fixas={fixas} />
    </div>
  );
}
