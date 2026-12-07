"use server";

import { revalidatePath } from "next/cache";
import {
  DespesaFixaSchema,
  DespesaSchema,
  alternarDespesaFixaAtiva,
  atualizarDespesa,
  criarDespesa,
  criarDespesaFixa,
  enviarComprovante,
  excluirDespesa,
  garantirDespesasDoMes,
  getUrlComprovante,
  marcarDespesaPaga,
} from "@/lib/data/despesas";

export type FormState = { error?: string; success?: string } | undefined;

function revalidarDespesas() {
  revalidatePath("/financeiro/despesas");
  revalidatePath("/financeiro");
}

function parseDespesaFormData(formData: FormData) {
  return {
    descricao: formData.get("descricao"),
    categoria: formData.get("categoria"),
    valor: formData.get("valor"),
    status: formData.get("status"),
    vencimento: formData.get("vencimento"),
    dataPagamento: formData.get("dataPagamento"),
    observacao: formData.get("observacao"),
  };
}

export async function criarDespesaAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = DespesaSchema.safeParse(parseDespesaFormData(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  try {
    await criarDespesa(parsed.data);
  } catch {
    return { error: "Não foi possível salvar." };
  }

  revalidarDespesas();
  return { success: "Despesa registrada." };
}

export async function atualizarDespesaAction(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const parsed = DespesaSchema.safeParse(parseDespesaFormData(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  try {
    await atualizarDespesa(id, parsed.data);
  } catch {
    return { error: "Não foi possível salvar." };
  }

  revalidarDespesas();
  return { success: "Despesa atualizada." };
}

export async function marcarDespesaPagaAction(id: string, dataPagamento: string) {
  await marcarDespesaPaga(id, dataPagamento);
  revalidarDespesas();
}

export async function excluirDespesaAction(id: string) {
  await excluirDespesa(id);
  revalidarDespesas();
}

export async function baixarComprovanteAction(id: string) {
  return getUrlComprovante(id);
}

export async function enviarComprovanteAction(id: string, formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("Selecione um arquivo.");
  await enviarComprovante(id, file);
  revalidarDespesas();
}

export async function garantirDespesasDoMesAction(mesChave: string) {
  await garantirDespesasDoMes(mesChave);
}

export async function criarDespesaFixaAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = DespesaFixaSchema.safeParse({
    descricao: formData.get("descricao"),
    categoria: formData.get("categoria"),
    valorPadrao: formData.get("valorPadrao"),
    diaVencimento: formData.get("diaVencimento"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  try {
    await criarDespesaFixa(parsed.data);
  } catch {
    return { error: "Não foi possível salvar." };
  }

  revalidatePath("/financeiro/despesas");
  return { success: "Despesa fixa cadastrada." };
}

export async function alternarDespesaFixaAtivaAction(id: string, ativa: boolean) {
  await alternarDespesaFixaAtiva(id, ativa);
  revalidatePath("/financeiro/despesas");
}
