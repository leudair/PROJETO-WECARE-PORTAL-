"use server";

import { revalidatePath } from "next/cache";
import { saveWeekEntriesBulk, type BulkEntryInput } from "@/lib/data/finance";

export type SaveWeekState = { error?: string; success?: string } | undefined;

async function salvar(weekStartDate: string, weekEndDate: string, status: "rascunho" | "confirmado", entries: BulkEntryInput[]) {
  await saveWeekEntriesBulk({ weekStartDate, weekEndDate, status, entries });
  revalidatePath("/financeiro/lancamento-semanal");
  revalidatePath("/financeiro");
  revalidatePath("/financeiro/lancamentos");
  revalidatePath("/admin");
}

export async function salvarRascunhoAction(weekStartDate: string, weekEndDate: string, entries: BulkEntryInput[]): Promise<SaveWeekState> {
  try {
    await salvar(weekStartDate, weekEndDate, "rascunho", entries);
  } catch {
    return { error: "Não foi possível salvar o rascunho." };
  }
  return { success: "Rascunho salvo." };
}

export async function confirmarSemanaAction(weekStartDate: string, weekEndDate: string, entries: BulkEntryInput[]): Promise<SaveWeekState> {
  try {
    await salvar(weekStartDate, weekEndDate, "confirmado", entries);
  } catch {
    return { error: "Não foi possível confirmar a semana." };
  }
  return { success: "Semana confirmada." };
}
