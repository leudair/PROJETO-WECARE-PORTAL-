"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseUrl } from "@/lib/supabase/env";

export type AnaliseState = { error?: string } | undefined;

// Chama a funcao analise-perfil com o login da propria pessoa: a chave da Apify
// fica so no Supabase e quem fez a analise vem do login, nunca do formulario.
export async function analisarPerfilAction(_s: AnaliseState, formData: FormData): Promise<AnaliseState> {
  const usuario = String(formData.get("usuario") ?? "").trim();
  const base = String(formData.get("base") ?? "/dashboard/analise");
  if (!usuario) return { error: "Digite o @ do Instagram." };

  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { error: "Sua sessão expirou. Entre de novo." };

  let id: string | null = null;
  try {
    const r = await fetch(`${supabaseUrl}/functions/v1/analise-perfil`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ usuario }),
      signal: AbortSignal.timeout(170_000),
    });
    const j = await r.json().catch(() => ({}));
    if (!j?.ok) return { error: j?.erro ?? "Não foi possível analisar agora. Tente de novo." };
    id = j.id;
  } catch {
    return { error: "A busca demorou demais. Tente de novo em instantes." };
  }
  redirect(`${base === "/admin/analise" ? "/admin/analise" : "/dashboard/analise"}/${id}`);
}
