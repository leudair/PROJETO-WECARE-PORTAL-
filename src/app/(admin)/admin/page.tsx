import { listFaturamentoMensalEmpresa } from "@/lib/data/admin";
import { custoIa, visaoGeral } from "@/lib/data/portal";
import { addDays, todayInSaoPaulo } from "@/lib/date";
import { CustoIaTabela } from "@/components/custo-ia-tabela";
import { PageHeader } from "@/components/page-header";
import { RankingWs } from "@/components/ranking-ws";
import { VisaoGeralMes } from "@/components/visao-geral-mes";
import { AnunciosVendasChart } from "./anuncios-vendas-chart";
import { CompanyRevenueChart } from "./company-revenue-chart";
import { CompanyRevenueYearChart } from "./company-revenue-year-chart";

const MESES_ABR = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// Visao geral do CEO, pensada para mostrar a empresa a um socio investidor:
// 1) mes atual x mesmas datas do mes anterior, 2) historico de faturamento,
// 3) resultado por vendedora no ano, 4) anuncios x vendas, 5) custo de IA.
export default async function AdminOverviewPage({ searchParams }: { searchParams: Promise<{ ia?: string; ano?: string }> }) {
  const { ia, ano: anoParam } = await searchParams;
  const periodoIa = ia === "mes" ? "mes" : "semana";
  const hoje = todayInSaoPaulo();
  const anoAtual = Number(hoje.slice(0, 4));
  const ano = /^\d{4}$/.test(anoParam ?? "") ? Number(anoParam) : anoAtual;
  const deIa = periodoIa === "mes" ? `${hoje.slice(0, 8)}01` : addDays(hoje, -6);

  const [faturamentoMensalEmpresa, custo, visao] = await Promise.all([
    listFaturamentoMensalEmpresa(),
    custoIa(deIa, hoje),
    visaoGeral(ano),
  ]);

  // % do mes ate hoje x mesmas datas do mes anterior (mesma regra do painel das vendedoras)
  let comparacao: { pct: number | null; rotulo: string } | undefined;
  if (visao) {
    const { atual, anterior } = visao.mes;
    const pct = anterior.faturamento > 0 ? ((atual.faturamento - anterior.faturamento) / anterior.faturamento) * 100 : null;
    const mesAnt = MESES_ABR[Number(anterior.de.slice(5, 7)) - 1];
    comparacao = { pct, rotulo: `no mês até hoje vs mesmas datas de ${mesAnt}` };
  }

  const anos = Array.from(new Set(faturamentoMensalEmpresa.map((m) => Number(m.mes.slice(0, 4)))))
    .filter((a) => a >= 2026)
    .sort();
  if (!anos.includes(anoAtual)) anos.push(anoAtual);

  const anunciosVendas = (visao?.mensal ?? [])
    .map((m) => ({
      mes: m.mes,
      faturamento: faturamentoMensalEmpresa.find((f) => f.mes === m.mes)?.faturamento ?? 0,
      anuncios: Number(m.anuncios),
    }))
    .filter((m) => m.mes <= hoje.slice(0, 7) && (m.faturamento > 0 || m.anuncios > 0));

  const queryIa = `&ano=${ano}`;
  const hrefAno = (a: number) => `?ano=${a}&ia=${periodoIa}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Visão geral"
        description="A empresa em números: vendas do mês em tempo real, histórico, resultado por vendedora, anúncios e custo de IA."
      />

      {visao && <VisaoGeralMes dados={visao} />}

      <CompanyRevenueChart data={faturamentoMensalEmpresa} comparacao={comparacao} />
      <CompanyRevenueYearChart data={faturamentoMensalEmpresa} />

      {visao && <RankingWs dados={visao} anos={anos} hrefAno={hrefAno} />}
      {visao && anunciosVendas.length > 0 && <AnunciosVendasChart ano={ano} data={anunciosVendas} />}

      {custo && <CustoIaTabela dados={custo} periodoAtivo={periodoIa} extraQuery={queryIa} />}
    </div>
  );
}
