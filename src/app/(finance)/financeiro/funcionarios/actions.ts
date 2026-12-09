"use server";

import { revalidatePath } from "next/cache";
import {
  FuncionarioSchema,
  atualizarFuncionario,
  criarFuncionario,
  enviarDocumento,
  excluirDocumento,
  getUrlDocumento,
  type DocumentoTipo,
} from "@/lib/data/funcionarios";

export type FormState = { error?: string; success?: string } | undefined;

export async function criarFuncionarioAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = FuncionarioSchema.safeParse({
    nome: formData.get("nome"),
    codigoVendedora: formData.get("codigoVendedora"),
    cargo: formData.get("cargo"),
    dataEntrada: formData.get("dataEntrada"),
    dataSaida: formData.get("dataSaida"),
    observacao: formData.get("observacao"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  try {
    await criarFuncionario(parsed.data);
  } catch {
    return { error: "Não foi possível salvar." };
  }

  revalidatePath("/financeiro/funcionarios");
  return { success: "Funcionário cadastrado." };
}

export async function atualizarFuncionarioAction(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const parsed = FuncionarioSchema.safeParse({
    nome: formData.get("nome"),
    codigoVendedora: formData.get("codigoVendedora"),
    cargo: formData.get("cargo"),
    dataEntrada: formData.get("dataEntrada"),
    dataSaida: formData.get("dataSaida"),
    observacao: formData.get("observacao"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  try {
    await atualizarFuncionario(id, parsed.data);
  } catch {
    return { error: "Não foi possível salvar." };
  }

  revalidatePath("/financeiro/funcionarios");
  revalidatePath(`/financeiro/funcionarios/${id}`);
  return { success: "Dados atualizados." };
}

const TIPOS_VALIDOS: DocumentoTipo[] = ["atestado", "contrato", "documento", "advertencia", "outro"];

export async function enviarDocumentoAction(funcionarioId: string, _state: FormState, formData: FormData): Promise<FormState> {
  const tipo = formData.get("tipo");
  const file = formData.get("file");

  if (typeof tipo !== "string" || !TIPOS_VALIDOS.includes(tipo as DocumentoTipo)) {
    return { error: "Tipo de documento inválido." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Selecione um arquivo." };
  }

  try {
    await enviarDocumento({
      funcionarioId,
      tipo: tipo as DocumentoTipo,
      dataInicio: (formData.get("dataInicio") as string) || undefined,
      dataFim: (formData.get("dataFim") as string) || undefined,
      observacao: (formData.get("observacao") as string) || undefined,
      file,
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Não foi possível enviar o arquivo." };
  }

  revalidatePath(`/financeiro/funcionarios/${funcionarioId}`);
  return { success: "Documento enviado." };
}

// Mesmo envio de documento do UploadDocumentoForm, so que a funcionaria vem
// de um select dentro do proprio formulario (em vez de ja vir presa por
// parametro) — usado na tela "Documentos completos", pra enviar sem precisar
// abrir a ficha da funcionaria primeiro.
export async function enviarDocumentoRapidoAction(_state: FormState, formData: FormData): Promise<FormState> {
  const funcionarioId = formData.get("funcionarioId");
  const tipo = formData.get("tipo");
  const file = formData.get("file");

  if (typeof funcionarioId !== "string" || !funcionarioId) {
    return { error: "Selecione a funcionária." };
  }
  if (typeof tipo !== "string" || !TIPOS_VALIDOS.includes(tipo as DocumentoTipo)) {
    return { error: "Tipo de documento inválido." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Selecione um arquivo." };
  }

  try {
    await enviarDocumento({
      funcionarioId,
      tipo: tipo as DocumentoTipo,
      dataInicio: (formData.get("dataInicio") as string) || undefined,
      dataFim: (formData.get("dataFim") as string) || undefined,
      observacao: (formData.get("observacao") as string) || undefined,
      file,
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Não foi possível enviar o arquivo." };
  }

  revalidatePath(`/financeiro/funcionarios/${funcionarioId}`);
  revalidatePath("/financeiro/funcionarios/documentos");
  return { success: "Documento enviado." };
}

export async function excluirDocumentoAction(funcionarioId: string, documentoId: string) {
  await excluirDocumento(documentoId);
  revalidatePath(`/financeiro/funcionarios/${funcionarioId}`);
  revalidatePath("/financeiro/funcionarios/documentos");
}

export async function baixarDocumentoAction(documentoId: string) {
  return getUrlDocumento(documentoId);
}
