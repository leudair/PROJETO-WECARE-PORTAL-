import "server-only";
import * as z from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireVendas } from "./auth";

const BUCKET = "vitrine";

// Modelos vem do uberdesigner.ai — a licenca deles proibe guardar ou exibir
// prompts e arquivos de projeto. Essa tabela guarda so o link publico da
// demonstracao e texto escrito pela WeCare. Nunca adicionar um campo "prompt"
// aqui nem fazer scraping do site deles.

export const ModeloSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Use só letras minúsculas, números e hífen."),
  title: z.string().trim().min(2, "Informe o nome do modelo."),
  niche: z.string().trim().min(2, "Selecione o nicho."),
  description: z.string().trim().optional().or(z.literal("").transform(() => undefined)),
  demoUrl: z.string().trim().url("Informe uma URL válida."),
  priceHint: z.string().trim().optional().or(z.literal("").transform(() => undefined)),
  notes: z.string().trim().optional().or(z.literal("").transform(() => undefined)),
  highlight: z.boolean().optional(),
  active: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});
export type ModeloInput = z.infer<typeof ModeloSchema>;

// Vendedora (role employee) e quem administra (admin/manager) veem a
// vitrine — financeiro nao, mesma logica de ja nao ter CRM. Essa funcao e
// usada pelas duas telas: a RLS ja filtra "active" pra quem nao e admin, mas
// o filtro de nicho/busca e feito aqui.
export async function listModelos(filtro: { niche?: string; busca?: string } = {}) {
  await requireVendas();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_showcase")
    .select("*")
    .order("highlight", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("title", { ascending: true });
  if (error) throw error;

  let modelos = data;
  if (filtro.niche) modelos = modelos.filter((m) => m.niche === filtro.niche);
  if (filtro.busca) {
    const termo = filtro.busca.trim().toLowerCase();
    modelos = modelos.filter(
      (m) => m.title.toLowerCase().includes(termo) || m.niche.toLowerCase().includes(termo) || m.description.toLowerCase().includes(termo),
    );
  }
  return modelos;
}

// Pagina publica (sem login) que o cliente abre — o link que a vendedora
// manda no WhatsApp. So campos seguros pra mostrar fora do portal: nunca
// "notes" (observacao interna, nem deveria existir no HTML dessa pagina).
// Bypassa RLS de proposito com o client admin, ja que quem abre essa pagina
// nao tem sessao nenhuma; so mostra se o modelo estiver ativo.
export async function getModeloPublico(slug: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("site_showcase")
    .select("slug, title, niche, demo_url, active")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getModelo(id: string) {
  await requireVendas();
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_showcase").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function criarModelo(input: ModeloInput) {
  await requireVendas();
  const supabase = await createClient();
  const { error } = await supabase.from("site_showcase").insert({
    slug: input.slug,
    title: input.title,
    niche: input.niche,
    description: input.description ?? "",
    demo_url: input.demoUrl,
    price_hint: input.priceHint ?? null,
    notes: input.notes ?? null,
    highlight: input.highlight ?? false,
    active: input.active ?? true,
    sort_order: input.sortOrder ?? 0,
  });
  if (error) throw error;
}

export async function atualizarModelo(id: string, input: ModeloInput) {
  await requireVendas();
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_showcase")
    .update({
      slug: input.slug,
      title: input.title,
      niche: input.niche,
      description: input.description ?? "",
      demo_url: input.demoUrl,
      price_hint: input.priceHint ?? null,
      notes: input.notes ?? null,
      highlight: input.highlight ?? false,
      active: input.active ?? true,
      sort_order: input.sortOrder ?? 0,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;
}

export async function alternarCampo(id: string, campo: "active" | "highlight", valor: boolean) {
  await requireVendas();
  const supabase = await createClient();
  const patch = campo === "active" ? { active: valor } : { highlight: valor };
  const { error } = await supabase
    .from("site_showcase")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function excluirModelo(id: string) {
  await requireVendas();
  const supabase = await createClient();

  const { data: modelo } = await supabase.from("site_showcase").select("image_url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("site_showcase").delete().eq("id", id);
  if (error) throw error;

  if (modelo?.image_url) {
    const caminho = modelo.image_url.split(`/${BUCKET}/`)[1];
    if (caminho) await supabase.storage.from(BUCKET).remove([caminho]);
  }
}

function sanitizeFileName(name: string) {
  const safe = name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-120);
  return safe || "capa.jpg";
}

// Print da pagina publica de demonstracao, enviado a mao pelo admin — nunca
// um arquivo do UberDesigner. Bucket publico (mesma logica do /public do
// projeto): sao so capturas de telas ja publicas, sem dado sensivel.
export async function enviarCapa(id: string, file: File) {
  await requireVendas();
  if (file.size === 0) throw new Error("Selecione uma imagem.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Imagem maior que 5 MB.");

  const supabase = await createClient();
  const caminho = `${id}/${Date.now()}_${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(caminho, file, {
    contentType: file.type || "image/jpeg",
  });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(caminho);
  const { error } = await supabase.from("site_showcase").update({ image_url: data.publicUrl }).eq("id", id);
  if (error) throw error;
  return data.publicUrl;
}
