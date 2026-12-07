import { NextRequest } from "next/server";
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import { requireFinance } from "@/lib/data/auth";
import { relatorioFinanceiroMensal, type FinancialBreakdown } from "@/lib/data/finance";

const MONTH_NAMES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, fontFamily: "Helvetica" },
  title: { fontSize: 16, fontWeight: 700, marginBottom: 2 },
  subtitle: { fontSize: 10, color: "#555", marginBottom: 16 },
  table: { display: "flex", width: "100%" },
  row: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#ddd", paddingVertical: 5 },
  headerRow: { flexDirection: "row", borderBottomWidth: 1.5, borderBottomColor: "#000", paddingVertical: 5 },
  totalRow: { flexDirection: "row", borderTopWidth: 1.5, borderTopColor: "#000", paddingVertical: 6, marginTop: 2 },
  cellName: { width: "16%", fontWeight: 400 },
  cell: { width: "10.5%", textAlign: "right" },
  headerCell: { width: "10.5%", textAlign: "right", fontWeight: 700 },
  headerCellName: { width: "16%", fontWeight: 700 },
  footer: { marginTop: 24, fontSize: 8, color: "#777" },
});

function Relatorio({
  mesLabel,
  linhas,
  totalBreakdown,
  geradoEm,
}: {
  mesLabel: string;
  linhas: { employeeName: string; breakdown: FinancialBreakdown }[];
  totalBreakdown: FinancialBreakdown;
  geradoEm: string;
}) {
  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <Text style={styles.title}>WeCare — Relatório financeiro mensal</Text>
        <Text style={styles.subtitle}>{mesLabel}</Text>

        <View style={styles.table}>
          <View style={styles.headerRow}>
            <Text style={styles.headerCellName}>Funcionária</Text>
            <Text style={styles.headerCell}>Faturamento</Text>
            <Text style={styles.headerCell}>Custo de plataforma</Text>
            <Text style={styles.headerCell}>Tokens IA</Text>
            <Text style={styles.headerCell}>Anúncios</Text>
            <Text style={styles.headerCell}>Imposto</Text>
            <Text style={styles.headerCell}>Comissão</Text>
            <Text style={styles.headerCell}>Variável</Text>
            <Text style={styles.headerCell}>Lucro líquido</Text>
          </View>

          {linhas.map((linha, i) => (
            <View key={i} style={styles.row}>
              <Text style={styles.cellName}>{linha.employeeName}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.faturamento)}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.custoOperacional)}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.custoIA)}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.custoAnuncios)}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.imposto)}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.comissao)}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.variavel)}</Text>
              <Text style={styles.cell}>{formatCurrency(linha.breakdown.lucroLiquido)}</Text>
            </View>
          ))}

          {linhas.length === 0 && (
            <View style={styles.row}>
              <Text>Nenhum lançamento nesse mês.</Text>
            </View>
          )}

          <View style={styles.totalRow}>
            <Text style={[styles.cellName, { fontWeight: 700 }]}>Total da empresa</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.faturamento)}</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.custoOperacional)}</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.custoIA)}</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.custoAnuncios)}</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.imposto)}</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.comissao)}</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.variavel)}</Text>
            <Text style={styles.headerCell}>{formatCurrency(totalBreakdown.lucroLiquido)}</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Gerado pelo Portal WeCare em {geradoEm}. Imposto, comissão e variável calculados pela alíquota fixa do regime
          (Simples Nacional) sobre o faturamento de cada lançamento semanal.
        </Text>
      </Page>
    </Document>
  );
}

export async function GET(request: NextRequest) {
  await requireFinance(); // redireciona se nao tiver acesso; DAL ja valida a sessao

  const mesParam = request.nextUrl.searchParams.get("mes");
  const mesChave = mesParam && /^\d{4}-\d{2}$/.test(mesParam) ? mesParam : new Date().toISOString().slice(0, 7);

  const { linhas, totalBreakdown } = await relatorioFinanceiroMensal(mesChave);
  const [ano, mes] = mesChave.split("-").map(Number);
  const mesLabel = `${MONTH_NAMES[mes - 1]} de ${ano}`;
  const geradoEm = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

  const buffer = await renderToBuffer(<Relatorio mesLabel={mesLabel} linhas={linhas} totalBreakdown={totalBreakdown} geradoEm={geradoEm} />);

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="relatorio-financeiro-${mesChave}.pdf"`,
    },
  });
}
