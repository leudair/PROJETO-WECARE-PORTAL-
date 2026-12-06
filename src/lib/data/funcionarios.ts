import "server-only";
import * as z from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireFinance } from "./auth";

const BUCKET = "funcionarios-documentos";
const TIPOS = ["atestado", "contrato", "documento", "outro"] as const;
export type DocumentoTipo = (typeof TIPOS)[number];

// Historico de quem ja trabalhou na empresa, atual ou nao. Gerenciado pelo
// financeiro, nao depende do perfil ainda existir no Portal (profile_id fica
// null se a conta for apagada depois).
export async function listFuncionariosHistorico() {
  await requireFinance();
  const admin = createAdminClient();

  const [{ data: funcionarios, error }, { data: documentos, error: docsError }] = await Promise.all([
    admin.from("funcionarios_historico").select("*").order("data_saida", { ascending: true, nullsFirst: true }).order("nome", { ascending: true }),
    admin.from("funcionarios_documentos").select("funcionario_id, tipo"),
  ]);
  if (error) throw error;
  if (docsError) throw docsError;

  const contagemByFuncionario = new Map<string, number>();
  for (const d of documentos) contagemByFuncionario.set(d.funcionario_id, (contagemByFuncionario.get(d.funcionario_id) ?? 0) + 1);

  return funcionarios.map((f) => ({ ...f, totalDocumentos: contagemByFuncionario.get(f.id) ?? 0 }));
}

export async function getFuncionarioComDocumentos(id: string) {
  await requireFinance();
  const admin = createAdminClient();

  const [{ data: funcionario, error }, { data: documentos, error: docsError }] = await Promise.all([
    admin.from("funcionarios_historico").select("*").eq("id", id).maybeSingle(),
    admin.from("funcionarios_documentos").select("*").eq("funcionario_id", id).order("created_at", { ascending: false }),
  ]);
  if (error) throw error;
  if (docsError) throw docsError;
  if (!funcionario) return null;

  return { funcionario, documentos };
}

export const FuncionarioSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome."),
  codigoVendedora: z.string().trim().optional().or(z.literal("").transform(() => undefined)),
  cargo: z.string().trim().optional().or(z.literal("").transform(() => undefined)),
  dataEntrada: z.string().date().optional().or(z.literal("").transform(() => undefined)),
  dataSaida: z.string().date().optional().or(z.literal("").transform(() => undefined)),
  observacao: z.string().trim().optional().or(z.literal("").transform(() => undefined)),
});

export async function criarFuncionario(input: z.infer<typeof FuncionarioSchema>) {
  await requireFinance();
  const admin = createAdminClient();
  const { error } = await admin.from("funcionarios_historico").insert({
    nome: input.nome,
    codigo_vendedora: input.codigoVendedora ?? null,
    cargo: input.cargo ?? null,
    data_entrada: input.dataEntrada ?? null,
    data_saida: input.dataSaida ?? null,
    observacao: input.observacao ?? null,
  });
  if (error) throw error;
}

export async function atualizarFuncionario(id: string, input: z.infer<typeof FuncionarioSchema>) {
  await requireFinance();
  const admin = createAdminClient();
  const { error } = await admin
    .from("funcionarios_historico")
    .update({
      nome: input.nome,
      codigo_vendedora: input.codigoVendedora ?? null,
      cargo: input.cargo ?? null,
      data_entrada: input.dataEntrada ?? null,
      data_saida: input.dataSaida ?? null,
      observacao: input.observacao ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;
}

// Nome do arquivo digitado pelo funcionario vira parte do caminho no
// storage — tira tudo que nao for letra/numero/ponto/traco pra nao dar
// problema de encoding nem permitir path traversal (ex: "../../segredo").
function sanitizeFileName(name: string) {
  const safe = name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-120);
  return safe || "arquivo";
}

export async function enviarDocumento(input: {
  funcionarioId: string;
  tipo: DocumentoTipo;
  dataInicio?: string;
  dataFim?: string;
  observacao?: string;
  file: File;
}) {
  const profile = await requireFinance();
  if (!TIPOS.includes(input.tipo)) throw new Error("Tipo de documento inválido.");
  if (input.file.size === 0) throw new Error("Selecione um arquivo.");
  if (input.file.size > 10 * 1024 * 1024) throw new Error("Arquivo maior que 10 MB.");

  const admin = createAdminClient();
  const caminho = `${input.funcionarioId}/${Date.now()}_${sanitizeFileName(input.file.name)}`;

  const { error: uploadError } = await admin.storage.from(BUCKET).upload(caminho, input.file, {
    contentType: input.file.type || "application/octet-stream",
  });
  if (uploadError) throw uploadError;

  const { error } = await admin.from("funcionarios_documentos").insert({
    funcionario_id: input.funcionarioId,
    tipo: input.tipo,
    nome_arquivo: input.file.name,
    caminho_storage: caminho,
    data_inicio: input.dataInicio || null,
    data_fim: input.dataFim || null,
    observacao: input.observacao || null,
    enviado_por: profile.id,
  });
  if (error) {
    // nao deixa o arquivo orfao no storage se o insert falhar
    await admin.storage.from(BUCKET).remove([caminho]);
    throw error;
  }
}

export async function excluirDocumento(id: string) {
  await requireFinance();
  const admin = createAdminClient();

  const { data: doc, error: findError } = await admin.from("funcionarios_documentos").select("caminho_storage").eq("id", id).maybeSingle();
  if (findError) throw findError;
  if (!doc) return;

  const { error: deleteRowError } = await admin.from("funcionarios_documentos").delete().eq("id", id);
  if (deleteRowError) throw deleteRowError;

  await admin.storage.from(BUCKET).remove([doc.caminho_storage]);
}

// URL assinada de curta duracao — nunca expoe o bucket nem a service key
// pro navegador, so o link temporario de download.
export async function getUrlDocumento(id: string) {
  await requireFinance();
  const admin = createAdminClient();

  const { data: doc, error } = await admin.from("funcionarios_documentos").select("caminho_storage, nome_arquivo").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!doc) throw new Error("Documento não encontrado.");

  const { data, error: urlError } = await admin.storage.from(BUCKET).createSignedUrl(doc.caminho_storage, 60, {
    download: doc.nome_arquivo,
  });
  if (urlError) throw urlError;
  return data.signedUrl;
}
