import { listFaturamentoMensalEmpresa } from "@/lib/data/admin";
import { custoIa } from "@/lib/data/portal";
import { addDays, todayInSaoPaulo } from "@/lib/date";
import { CustoIaTabela } from "@/components/custo-ia-tabela";
import { PageHeader } from "@/components/page-header";
import { CompanyRevenueChart } from "./company-revenue-chart";
import { CompanyRevenueYearChart } from "./company-revenue-year-chart";

// Visao geral: so grafico, informacao da empresa como um todo — os dados por
// funcionaria (dinheiro na mesa, lembretes) moraram pra "Equipe hoje", que ja
// e a pagina de acompanhamento por pessoa.
export default async function AdminOverviewPage({ searchParams }: { searchParams: Promise<{ ia?: string }> }) {
  const { ia } = await searchParams;
  const periodoIa = ia === "mes" ? "mes" : "semana";
  const hoje = todayInSaoPaulo();
  const deIa = periodoIa === "mes" ? `${hoje.slice(0, 8)}01` : addDays(hoje, -6);
  const [faturamentoMensalEmpresa, custo] = await Promise.all([listFaturamentoMensalEmpresa(), custoIa(deIa, hoje)]);

  return (
    <div className="space-y-6">
      <PageHeader title="Visão geral" description="Faturamento da empresa e custo de IA por vendedora." />

      <CompanyRevenueChart data={faturamentoMensalEmpresa} />
      <CompanyRevenueYearChart data={faturamentoMensalEmpresa} />

      {custo && <CustoIaTabela dados={custo} periodoAtivo={periodoIa} />}
    </div>
  );
}
