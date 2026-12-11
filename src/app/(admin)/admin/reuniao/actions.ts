"use server";

import { requireAdmin } from "@/lib/data/auth";
import { createClient } from "@/lib/supabase/server";

export const STATUS_OPTIONS = ["agendada", "confirmada", "concluida", "cancelada"] as const;
export type ReuniaoStatus = (typeof STATUS_OPTIONS)[number];
export const STATUS_LABEL: Record<ReuniaoStatus, string> = {
  agendada: "Agendada",
  confirmada: "Confirmada",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export type ReuniaoItem = {
  id: string;
  titulo: string;
  data: string; // "YYYY-MM-DD"
  hora: string | null;
  observacao: string | null;
  status: string;
  origem: string;
  ownerId: string;
  ownerName: string;
  contactId: string | null;
  contactName: string | null;
};

export type ReunioesDoMes = { days: Record<string, ReuniaoItem[]>; total: number };

// Reunioes do mes (monthKey "YYYY-MM"), agrupadas por dia — alimenta o
// calendario do painel "Reunião". Hoje so existem reunioes cadastradas a mao;
// quando a IA dos anuncios comecar a marcar reuniao sozinha (bastante volume,
// ja escalado), a ideia e que ela grave direto nessa mesma tabela (ver campo
// "origem") e apareca aqui do mesmo jeito — por isso ownerId/contactId vao
// junto, pra dar pra agrupar e ligar ao contato certo mesmo em volume maior.
export async function listReunioesDoMes(monthKey: string): Promise<ReunioesDoMes> {
  await requireAdmin();
  const supabase = await createClient();

  const [year, month] = monthKey.split("-").map(Number);
  const from = `${monthKey}-01`;
  const to = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10); // dia 1 do mes seguinte (exclusivo)

  const [{ data: reunioes, error: reunioesError }, { data: profiles, error: profilesError }, { data: contacts, error: contactsError }] =
    await Promise.all([
      supabase.from("reunioes").select("*").gte("data", from).lt("data", to).order("hora", { ascending: true, nullsFirst: false }),
      supabase.from("profiles").select("id, full_name"),
      supabase.from("contacts").select("id, name"),
    ]);

  if (reunioesError) throw reunioesError;
  if (profilesError) throw profilesError;
  if (contactsError) throw contactsError;

  const profileById = new Map(profiles.map((p) => [p.id, p.full_name]));
  const contactById = new Map(contacts.map((c) => [c.id, c.name]));

  const days: Record<string, ReuniaoItem[]> = {};
  for (const r of reunioes) {
    const item: ReuniaoItem = {
      id: r.id,
      titulo: r.titulo,
      data: r.data,
      hora: r.hora,
      observacao: r.observacao,
      status: r.status,
      origem: r.origem,
      ownerId: r.owner_id,
      ownerName: profileById.get(r.owner_id) ?? "—",
      contactId: r.contact_id,
      contactName: r.contact_id ? (contactById.get(r.contact_id) ?? null) : null,
    };
    (days[r.data] ??= []).push(item);
  }

  return { days, total: reunioes.length };
}

export async function createReuniao(input: { titulo: string; data: string; hora: string | null; observacao: string | null }) {
  const profile = await requireAdmin();
  if (!input.titulo.trim()) throw new Error("Dá um título pra reunião (nome do cliente/assunto).");
  if (!input.data) throw new Error("Escolhe o dia da reunião.");

  const supabase = await createClient();
  const { error } = await supabase.from("reunioes").insert({
    owner_id: profile.id,
    titulo: input.titulo.trim(),
    data: input.data,
    hora: input.hora || null,
    observacao: input.observacao?.trim() || null,
    origem: "manual",
  });
  if (error) throw error;
}

export async function atualizarStatusReuniao(id: string, status: ReuniaoStatus) {
  await requireAdmin();
  if (!STATUS_OPTIONS.includes(status)) throw new Error("Status inválido.");
  const supabase = await createClient();
  const { error } = await supabase.from("reunioes").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

// Linha completa guardada pelo chamador pra oferecer "Desfazer" depois de
// excluir — igual ao que entra em "reunioes" (inclui owner/contato/status
// originais, pra desfazer recriar fiel mesmo se a reuniao tiver vindo de
// origem automatica, nao so das criadas manualmente por aqui).
export type ReuniaoExcluida = {
  ownerId: string;
  contactId: string | null;
  titulo: string;
  data: string;
  hora: string | null;
  observacao: string | null;
  status: string;
  origem: string;
};

export async function deleteReuniao(id: string): Promise<ReuniaoExcluida | null> {
  await requireAdmin();
  const supabase = await createClient();

  const { data: row, error: findError } = await supabase.from("reunioes").select("*").eq("id", id).maybeSingle();
  if (findError) throw findError;

  const { error } = await supabase.from("reunioes").delete().eq("id", id);
  if (error) throw error;
  if (!row) return null;

  return {
    ownerId: row.owner_id,
    contactId: row.contact_id,
    titulo: row.titulo,
    data: row.data,
    hora: row.hora,
    observacao: row.observacao,
    status: row.status,
    origem: row.origem,
  };
}

// Desfaz uma exclusao recriando a linha exatamente como estava (mesmo
// owner/contato/status/origem — nao usa o profile de quem clicou "Desfazer").
export async function restaurarReuniao(input: ReuniaoExcluida) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("reunioes").insert({
    owner_id: input.ownerId,
    contact_id: input.contactId,
    titulo: input.titulo,
    data: input.data,
    hora: input.hora,
    observacao: input.observacao,
    status: input.status,
    origem: input.origem,
  });
  if (error) throw error;
}
