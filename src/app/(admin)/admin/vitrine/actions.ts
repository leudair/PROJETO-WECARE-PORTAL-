"use server";

import { revalidatePath } from "next/cache";
import { ModeloSchema, alternarCampo, atualizarModelo, criarModelo, enviarCapa, excluirModelo } from "@/lib/data/vitrine";

export type FormState = { error?: string; success?: string } | undefined;

function parseFormData(formData: FormData) {
  return {
    slug: formData.get("slug"),
    title: formData.get("title"),
    niche: formData.get("niche"),
    description: formData.get("description"),
    demoUrl: formData.get("demoUrl"),
    priceHint: formData.get("priceHint"),
    notes: formData.get("notes"),
    highlight: formData.get("highlight") === "on",
    active: formData.get("active") === "on",
    sortOrder: formData.get("sortOrder") || "0",
  };
}

export async function criarModeloAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = ModeloSchema.safeParse(parseFormData(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  try {
    await criarModelo(parsed.data);
  } catch (e) {
    return { error: e instanceof Error && e.message.includes("duplicate") ? "Já existe um modelo com esse slug." : "Não foi possível salvar." };
  }

  revalidatePath("/admin/vitrine");
  revalidatePath("/dashboard/vitrine");
  return { success: "Modelo cadastrado." };
}

export async function atualizarModeloAction(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const parsed = ModeloSchema.safeParse(parseFormData(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  try {
    await atualizarModelo(id, parsed.data);
  } catch {
    return { error: "Não foi possível salvar." };
  }

  revalidatePath("/admin/vitrine");
  revalidatePath("/dashboard/vitrine");
  return { success: "Modelo atualizado." };
}

export async function alternarCampoAction(id: string, campo: "active" | "highlight", valor: boolean) {
  await alternarCampo(id, campo, valor);
  revalidatePath("/admin/vitrine");
  revalidatePath("/dashboard/vitrine");
}

export async function excluirModeloAction(id: string) {
  await excluirModelo(id);
  revalidatePath("/admin/vitrine");
  revalidatePath("/dashboard/vitrine");
}

export async function enviarCapaAction(id: string, formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("Selecione uma imagem.");
  await enviarCapa(id, file);
  revalidatePath("/admin/vitrine");
  revalidatePath("/dashboard/vitrine");
}
