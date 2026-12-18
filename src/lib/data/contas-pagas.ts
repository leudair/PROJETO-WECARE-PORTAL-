import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireFinance } from "./auth";

const BUCKET = "despesas-comprovantes";

export async function listContasPagas(mesChave: string) {
  await requireFinance();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contas_pagas")
    .select("*")
    .eq("mes_chave", mesChave)
    .order("data_pagamento", { ascending: false });
  if (error) throw error;
  return data;
}

function sanitizeFileName(name: string) {
  const safe = name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-120);
  return safe || "comprovante";
}

export async function enviarContaPaga(input: { mesChave: string; dataPagamento: string; file: File }) {
  const profile = await requireFinance();
  if (input.file.size === 0) throw new Error("Selecione um arquivo.");
  if (input.file.size > 10 * 1024 * 1024) throw new Error("Arquivo maior que 10 MB.");

  const admin = createAdminClient();
  const caminho = `contas-pagas/${input.mesChave}/${Date.now()}_${sanitizeFileName(input.file.name)}`;

  const { error: uploadError } = await admin.storage.from(BUCKET).upload(caminho, input.file, {
    contentType: input.file.type || "application/octet-stream",
  });
  if (uploadError) throw uploadError;

  const { error } = await admin.from("contas_pagas").insert({
    mes_chave: input.mesChave,
    data_pagamento: input.dataPagamento,
    arquivo_path: caminho,
    nome_arquivo: input.file.name,
    created_by: profile.id,
  });
  if (error) {
    await admin.storage.from(BUCKET).remove([caminho]);
    throw error;
  }
}

export async function getUrlContaPaga(id: string) {
  await requireFinance();
  const admin = createAdminClient();
  const { data: conta, error } = await admin.from("contas_pagas").select("arquivo_path").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!conta) throw new Error("Comprovante não encontrado.");

  const { data, error: urlError } = await admin.storage.from(BUCKET).createSignedUrl(conta.arquivo_path, 60);
  if (urlError) throw urlError;
  return data.signedUrl;
}

export async function excluirContaPaga(id: string) {
  await requireFinance();
  const admin = createAdminClient();
  const { data: conta } = await admin.from("contas_pagas").select("arquivo_path").eq("id", id).maybeSingle();
  const { error } = await admin.from("contas_pagas").delete().eq("id", id);
  if (error) throw error;

  if (conta?.arquivo_path) {
    await admin.storage.from(BUCKET).remove([conta.arquivo_path]);
  }
}
