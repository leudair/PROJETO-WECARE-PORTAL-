import "server-only";
import * as z from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireFinance, requireProfile } from "./auth";

// Percentuais fixos do regime da empresa (Simples Nacional). Se a aliquota
// mudar de faixa um dia, so mexer aqui — o resto do calculo se ajusta sozinho.
export const TAX_RATE = 0.15; // imposto
export const COMMISSION_RATE = 0.025; // comissao
export const VARIABLE_RATE = 0.045; // demais custos variaveis (22% medio total - 15% - 2,5%)

// custo operacional nao pode passar disso em relacao ao faturamento da
// semana — acima do limite, a UI mostra um alerta.
export const CUSTO_OPERACIONAL_ALERT_PCT = 20;

export interface FinancialBreakdown {
  faturamento: number;
  custoOperacional: number;
  custoOperacionalPct: number;
  custoAnuncios: number;
  imposto: number;
  comissao: number;
  variavel: number;
  saldoOperacao: number;
  lucroLiquido: number;
}

export function computeFinancials(input: {
  faturamento: number;
  custoOperacional: number;
  custoAnuncios: number;
}): FinancialBreakdown {
  const imposto = input.faturamento * TAX_RATE;
  const comissao = input.faturamento * COMMISSION_RATE;
  const variavel = input.faturamento * VARIABLE_RATE;
  const saldoOperacao = input.faturamento - input.custoOperacional - imposto - comissao - variavel;
  const lucroLiquido = saldoOperacao - input.custoAnuncios;
  // ao contrario de imposto/comissao/variavel (percentuais fixos do regime),
  // esse aqui e' so informativo — mostra quanto do faturamento da semana foi
  // consumido pelo custo operacional, pra acompanhar se esta subindo ou
  // descendo semana a semana.
  const custoOperacionalPct = input.faturamento > 0 ? (input.custoOperacional / input.faturamento) * 100 : 0;

  return {
    faturamento: input.faturamento,
    custoOperacional: input.custoOperacional,
    custoOperacionalPct,
    custoAnuncios: input.custoAnuncios,
    imposto,
    comissao,
    variavel,
    saldoOperacao,
    lucroLiquido,
  };
}

export async function listEmployeesForFinance() {
  await requireFinance();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "employee")
    .order("full_name", { ascending: true });
  if (error) throw error;
  return data;
}

export async function listFinancialEntries() {
  await requireFinance();
  const supabase = await createClient();

  const [{ data: entries, error: entriesError }, { data: profiles, error: profilesError }] = await Promise.all([
    supabase.from("financial_entries").select("*").order("week_start_date", { ascending: false }),
    supabase.from("profiles").select("id, full_name"),
  ]);

  if (entriesError) throw entriesError;
  if (profilesError) throw profilesError;

  const nameById = new Map(profiles.map((p) => [p.id, p.full_name]));

  return entries.map((entry) => ({
    entry,
    employeeName: nameById.get(entry.employee_id) ?? "—",
    breakdown: computeFinancials({
      faturamento: entry.faturamento,
      custoOperacional: entry.custo_operacional,
      custoAnuncios: entry.custo_anuncios,
    }),
  }));
}

export async function getEmployeeFinancialHistory(employeeId: string) {
  await requireFinance();
  const supabase = await createClient();

  const [{ data: entries, error: entriesError }, { data: profile, error: profileError }] = await Promise.all([
    supabase
      .from("financial_entries")
      .select("*")
      .eq("employee_id", employeeId)
      .order("week_start_date", { ascending: false }),
    supabase.from("profiles").select("id, full_name").eq("id", employeeId).single(),
  ]);

  if (entriesError) throw entriesError;
  if (profileError) throw profileError;

  return {
    employeeName: profile.full_name,
    entries: entries.map((entry) => ({
      entry,
      breakdown: computeFinancials({
        faturamento: entry.faturamento,
        custoOperacional: entry.custo_operacional,
        custoAnuncios: entry.custo_anuncios,
      }),
    })),
  };
}

// Resumo do mes inteiro, por funcionaria + total da empresa — usado no
// relatorio em PDF que o financeiro manda pra contabilidade.
export async function relatorioFinanceiroMensal(mesChave: string) {
  await requireFinance();
  const rows = await listFinancialEntries();

  const doMes = rows.filter((r) => r.entry.week_start_date.slice(0, 7) === mesChave);

  const porFuncionaria = new Map<
    string,
    { employeeName: string; faturamento: number; custoOperacional: number; custoAnuncios: number }
  >();
  for (const { entry, employeeName } of doMes) {
    const acc = porFuncionaria.get(entry.employee_id) ?? { employeeName, faturamento: 0, custoOperacional: 0, custoAnuncios: 0 };
    acc.faturamento += entry.faturamento;
    acc.custoOperacional += entry.custo_operacional;
    acc.custoAnuncios += entry.custo_anuncios;
    porFuncionaria.set(entry.employee_id, acc);
  }

  const linhas = [...porFuncionaria.values()]
    .map((acc) => ({ employeeName: acc.employeeName, breakdown: computeFinancials(acc) }))
    .sort((a, b) => b.breakdown.faturamento - a.breakdown.faturamento);

  const totais = linhas.reduce(
    (acc, linha) => ({
      faturamento: acc.faturamento + linha.breakdown.faturamento,
      custoOperacional: acc.custoOperacional + linha.breakdown.custoOperacional,
      custoAnuncios: acc.custoAnuncios + linha.breakdown.custoAnuncios,
    }),
    { faturamento: 0, custoOperacional: 0, custoAnuncios: 0 },
  );

  return { mesChave, linhas, totalBreakdown: computeFinancials(totais) };
}

// Monta um texto com os ultimos N meses de lancamentos, por mes e por
// funcionaria — usado como contexto pro agente de IA financeiro responder
// perguntas sobre os numeros ja lancados. So leitura, nao faz calculo novo
// alem do que a tela financeira ja mostra.
export async function dadosParaAgenteFinanceiro(meses = 6) {
  await requireFinance();
  const rows = await listFinancialEntries();

  const porMesEFuncionaria = new Map<string, Map<string, { faturamento: number; custoOperacional: number; custoAnuncios: number }>>();
  for (const { entry, employeeName } of rows) {
    const mesChave = entry.week_start_date.slice(0, 7);
    if (!porMesEFuncionaria.has(mesChave)) porMesEFuncionaria.set(mesChave, new Map());
    const porFuncionaria = porMesEFuncionaria.get(mesChave)!;
    const acc = porFuncionaria.get(employeeName) ?? { faturamento: 0, custoOperacional: 0, custoAnuncios: 0 };
    acc.faturamento += entry.faturamento;
    acc.custoOperacional += entry.custo_operacional;
    acc.custoAnuncios += entry.custo_anuncios;
    porFuncionaria.set(employeeName, acc);
  }

  const mesesOrdenados = [...porMesEFuncionaria.keys()].sort().reverse().slice(0, meses);

  const linhas: string[] = [];
  for (const mesChave of mesesOrdenados.sort()) {
    const porFuncionaria = porMesEFuncionaria.get(mesChave)!;
    let totalMes = { faturamento: 0, custoOperacional: 0, custoAnuncios: 0 };
    linhas.push(`\nMês ${mesChave}:`);
    for (const [nome, acc] of [...porFuncionaria.entries()].sort((a, b) => b[1].faturamento - a[1].faturamento)) {
      const breakdown = computeFinancials(acc);
      linhas.push(
        `  ${nome}: faturamento ${formatBRL(breakdown.faturamento)}, custo operacional ${formatBRL(breakdown.custoOperacional)}, anúncios ${formatBRL(breakdown.custoAnuncios)}, imposto ${formatBRL(breakdown.imposto)}, comissão ${formatBRL(breakdown.comissao)}, variável ${formatBRL(breakdown.variavel)}, lucro líquido ${formatBRL(breakdown.lucroLiquido)}`,
      );
      totalMes = {
        faturamento: totalMes.faturamento + acc.faturamento,
        custoOperacional: totalMes.custoOperacional + acc.custoOperacional,
        custoAnuncios: totalMes.custoAnuncios + acc.custoAnuncios,
      };
    }
    const totalBreakdown = computeFinancials(totalMes);
    linhas.push(`  Total da empresa no mês: faturamento ${formatBRL(totalBreakdown.faturamento)}, lucro líquido ${formatBRL(totalBreakdown.lucroLiquido)}`);
  }

  return linhas.join("\n");
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export const FinancialEntrySchema = z
  .object({
    employeeId: z.uuid(),
    weekStartDate: z.string().date(),
    weekEndDate: z.string().date(),
    faturamento: z.coerce.number().min(0, "Valor não pode ser negativo."),
    custoOperacional: z.coerce.number().min(0, "Valor não pode ser negativo."),
    custoAnuncios: z.coerce.number().min(0, "Valor não pode ser negativo."),
  })
  .refine((data) => data.weekEndDate >= data.weekStartDate, {
    message: "A data de saída não pode ser antes da data de entrada.",
    path: ["weekEndDate"],
  });

export async function upsertFinancialEntry(input: z.infer<typeof FinancialEntrySchema>) {
  const profile = await requireFinance();
  const supabase = await createClient();

  const { error } = await supabase.from("financial_entries").upsert(
    {
      employee_id: input.employeeId,
      week_start_date: input.weekStartDate,
      week_end_date: input.weekEndDate,
      faturamento: input.faturamento,
      custo_operacional: input.custoOperacional,
      custo_anuncios: input.custoAnuncios,
      created_by: profile.id,
    },
    { onConflict: "employee_id,week_start_date" }
  );

  if (error) throw error;
}

export async function listMonthlyRevenueEntries() {
  await requireFinance();
  const supabase = await createClient();

  const [{ data: entries, error: entriesError }, { data: profiles, error: profilesError }] = await Promise.all([
    supabase.from("monthly_revenue_entries").select("*").order("month_start_date", { ascending: false }),
    supabase.from("profiles").select("id, full_name"),
  ]);

  if (entriesError) throw entriesError;
  if (profilesError) throw profilesError;

  const nameById = new Map(profiles.map((p) => [p.id, p.full_name]));

  return entries.map((entry) => ({
    entry,
    employeeName: nameById.get(entry.employee_id) ?? "—",
  }));
}

export const MonthlyRevenueEntrySchema = z.object({
  employeeId: z.uuid(),
  monthStartDate: z.string().date(),
  faturamento: z.coerce.number().min(0, "Valor não pode ser negativo."),
});

export async function upsertMonthlyRevenueEntry(input: z.infer<typeof MonthlyRevenueEntrySchema>) {
  const profile = await requireFinance();
  const supabase = await createClient();

  const { error } = await supabase.from("monthly_revenue_entries").upsert(
    {
      employee_id: input.employeeId,
      month_start_date: input.monthStartDate,
      faturamento: input.faturamento,
      created_by: profile.id,
    },
    { onConflict: "employee_id,month_start_date" }
  );

  if (error) throw error;
}

// Visivel para qualquer funcionario logado (nao so financeiro/admin) — a
// funcao SECURITY DEFINER no banco expoe deliberadamente so nome+faturamento
// da semana mais recente, nunca os custos.
export async function getWeeklyLeaderboard() {
  await requireProfile();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_weekly_leaderboard");
  if (error) throw error;
  return data;
}
