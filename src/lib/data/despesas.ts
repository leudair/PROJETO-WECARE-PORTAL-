import "server-only";
import * as z from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireFinance } from "./auth";
import { DESPESA_CATEGORIAS } from "@/lib/despesas-categorias";

const BUCKET = "despesas-comprovantes";

export const DespesaFixaSchema = z.object({
  descricao: z.string().trim().min(2, "Informe a descrição."),
  categoria: z.enum(DESPESA_CATEGORIAS),
  valorPadrao: z.coerce.number().min(0, "Valor não pode ser negativo."),
  diaVencimento: z.coerce.number().int().min(1).max(28),
});
export type DespesaFixaInput = z.infer<typeof DespesaFixaSchema>;

export async function listDespesasFixas() {
  await requireFinance();
  const supabase = await createClient();
  const { data, error } = await supabase.from("despesas_fixas").select("*").order("descricao", { ascending: true });
  if (error) throw error;
  return data;
}

export async function criarDespesaFixa(input: DespesaFixaInput) {
  const profile = await requireFinance();
  const supabase = await createClient();
  const { error } = await supabase.from("despesas_fixas").insert({
    descricao: input.descricao,
    categoria: input.categoria,
    valor_padrao: input.valorPadrao,
    dia_vencimento: input.diaVencimento,
    created_by: profile.id,
  });
  if (error) throw error;
}

export async function alternarDespesaFixaAtiva(id: string, ativa: boolean) {
  await requireFinance();
  const supabase = await createClient();
  const { error } = await supabase.from("despesas_fixas").update({ ativa, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

function ultimoDiaDoMes(ano: number, mesIndex0: number) {
  return new Date(ano, mesIndex0 + 1, 0).getDate();
}

// Garante que toda despesa fixa ativa tenha uma ocorrencia (linha em
// "despesas") no mes pedido — roda sempre que a tela de despesas carrega,
// sem precisar de cron. O indice unico (despesa_fixa_id, vencimento_mes) evita
// gerar duplicado se rodar duas vezes.
export async function garantirDespesasDoMes(mesChave: string) {
  const profile = await requireFinance();
  const supabase = await createClient();

  const { data: fixas, error: fixasError } = await supabase.from("despesas_fixas").select("*").eq("ativa", true);
  if (fixasError) throw fixasError;
  if (fixas.length === 0) return;

  const { data: existentes, error: existentesError } = await supabase
    .from("despesas")
    .select("despesa_fixa_id")
    .eq("vencimento_mes", mesChave)
    .not("despesa_fixa_id", "is", null);
  if (existentesError) throw existentesError;
  const jaExiste = new Set(existentes.map((e) => e.despesa_fixa_id));

  const faltando = fixas.filter((f) => !jaExiste.has(f.id));
  if (faltando.length === 0) return;

  const [ano, mes] = mesChave.split("-").map(Number);
  const novas = faltando.map((f) => {
    const dia = Math.min(f.dia_vencimento, ultimoDiaDoMes(ano, mes - 1));
    const vencimento = `${mesChave}-${String(dia).padStart(2, "0")}`;
    return {
      despesa_fixa_id: f.id,
      descricao: f.descricao,
      categoria: f.categoria,
      valor: f.valor_padrao,
      status: "a_pagar" as const,
      vencimento,
      vencimento_mes: mesChave,
      created_by: profile.id,
    };
  });

  const { error } = await supabase.from("despesas").insert(novas);
  if (error) throw error;
}

export const DespesaSchema = z.object({
  descricao: z.string().trim().min(2, "Informe a descrição."),
  categoria: z.enum(DESPESA_CATEGORIAS),
  valor: z.coerce.number().min(0, "Valor não pode ser negativo."),
  status: z.enum(["a_pagar", "pago"]),
  vencimento: z.string().date().optional().or(z.literal("").transform(() => undefined)),
  dataPagamento: z.string().date().optional().or(z.literal("").transform(() => undefined)),
  observacao: z.string().trim().optional().or(z.literal("").transform(() => undefined)),
});
export type DespesaInput = z.infer<typeof DespesaSchema>;

export async function listDespesas(filtro: { mes?: string; status?: "a_pagar" | "pago"; categoria?: string } = {}) {
  await requireFinance();
  const supabase = await createClient();

  let query = supabase.from("despesas").select("*").order("vencimento", { ascending: true, nullsFirst: false });
  if (filtro.mes) query = query.eq("vencimento_mes", filtro.mes);
  if (filtro.status) query = query.eq("status", filtro.status);
  if (filtro.categoria) query = query.eq("categoria", filtro.categoria);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// Mes de competencia da despesa: pelo vencimento quando tem um, senao pela
// data do pagamento (ex: compra avulsa marcada como paga na hora, sem
// vencimento nenhum) — sem isso a despesa some do filtro por mes da tela.
function competenciaDaDespesa(input: DespesaInput, dataPagamento: string | null) {
  if (input.vencimento) return input.vencimento.slice(0, 7);
  if (dataPagamento) return dataPagamento.slice(0, 7);
  return null;
}

export async function criarDespesa(input: DespesaInput) {
  const profile = await requireFinance();
  const supabase = await createClient();
  const dataPagamento = input.status === "pago" ? (input.dataPagamento ?? new Date().toISOString().slice(0, 10)) : null;
  const { error } = await supabase.from("despesas").insert({
    descricao: input.descricao,
    categoria: input.categoria,
    valor: input.valor,
    status: input.status,
    vencimento: input.vencimento ?? null,
    vencimento_mes: competenciaDaDespesa(input, dataPagamento),
    data_pagamento: dataPagamento,
    observacao: input.observacao ?? null,
    created_by: profile.id,
  });
  if (error) throw error;
}

export async function atualizarDespesa(id: string, input: DespesaInput) {
  const profile = await requireFinance();
  const supabase = await createClient();
  const dataPagamento = input.status === "pago" ? (input.dataPagamento ?? new Date().toISOString().slice(0, 10)) : null;
  const { error } = await supabase
    .from("despesas")
    .update({
      descricao: input.descricao,
      categoria: input.categoria,
      valor: input.valor,
      status: input.status,
      vencimento: input.vencimento ?? null,
      vencimento_mes: competenciaDaDespesa(input, dataPagamento),
      data_pagamento: dataPagamento,
      observacao: input.observacao ?? null,
      atualizado_por: profile.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;
}

export async function marcarDespesaPaga(id: string, dataPagamento: string) {
  const profile = await requireFinance();
  const supabase = await createClient();
  const { error } = await supabase
    .from("despesas")
    .update({ status: "pago", data_pagamento: dataPagamento, atualizado_por: profile.id, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function excluirDespesa(id: string) {
  await requireFinance();
  const supabase = await createClient();

  const { data: despesa } = await supabase.from("despesas").select("comprovante_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("despesas").delete().eq("id", id);
  if (error) throw error;

  if (despesa?.comprovante_path) {
    const admin = createAdminClient();
    await admin.storage.from(BUCKET).remove([despesa.comprovante_path]);
  }
}

function sanitizeFileName(name: string) {
  const safe = name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-120);
  return safe || "comprovante";
}

export async function enviarComprovante(id: string, file: File) {
  await requireFinance();
  if (file.size === 0) throw new Error("Selecione um arquivo.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Arquivo maior que 10 MB.");

  const admin = createAdminClient();
  const caminho = `${id}/${Date.now()}_${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await admin.storage.from(BUCKET).upload(caminho, file, {
    contentType: file.type || "application/octet-stream",
  });
  if (uploadError) throw uploadError;

  const { error } = await admin.from("despesas").update({ comprovante_path: caminho }).eq("id", id);
  if (error) {
    await admin.storage.from(BUCKET).remove([caminho]);
    throw error;
  }
}

export async function getUrlComprovante(id: string) {
  await requireFinance();
  const admin = createAdminClient();
  const { data: despesa, error } = await admin.from("despesas").select("comprovante_path, descricao").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!despesa?.comprovante_path) throw new Error("Essa despesa não tem comprovante.");

  const { data, error: urlError } = await admin.storage.from(BUCKET).createSignedUrl(despesa.comprovante_path, 60);
  if (urlError) throw urlError;
  return data.signedUrl;
}

// Pras 2 ultimas pontas do resumo da empresa: despesas pagas no periodo (pela
// data efetiva do pagamento) e contas a pagar que vencem ate o fim do
// periodo (inclui atrasadas).
export async function resumoDespesas(periodoInicio: string, periodoFim: string) {
  await requireFinance();
  const supabase = await createClient();

  const [{ data: pagas, error: pagasError }, { data: aPagar, error: aPagarError }] = await Promise.all([
    supabase.from("despesas").select("valor").eq("status", "pago").gte("data_pagamento", periodoInicio).lte("data_pagamento", periodoFim),
    supabase.from("despesas").select("valor").eq("status", "a_pagar").lte("vencimento", periodoFim),
  ]);
  if (pagasError) throw pagasError;
  if (aPagarError) throw aPagarError;

  return {
    despesasPagas: pagas.reduce((s, d) => s + d.valor, 0),
    contasAPagar: aPagar.reduce((s, d) => s + d.valor, 0),
  };
}
