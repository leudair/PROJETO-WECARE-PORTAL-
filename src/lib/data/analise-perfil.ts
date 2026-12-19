import "server-only";
import { createClient } from "@/lib/supabase/server";

// Quem fez ve as proprias analises; CEO e gerente veem todas (RLS da tabela).
export async function listarAnalises(limite = 30) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("analises_perfil")
    .select("id, usuario, perfil, resultado, criado_em, criado_por")
    .order("criado_em", { ascending: false })
    .limit(limite);
  return data ?? [];
}

export async function getAnalise(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("analises_perfil").select("*").eq("id", id).maybeSingle();
  return data;
}

// A analise anterior do mesmo @ (para o "antes e depois").
export async function getAnaliseAnterior(usuario: string, antesDe: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("analises_perfil")
    .select("id, resultado, criado_em")
    .ilike("usuario", usuario)
    .lt("criado_em", antesDe)
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}
