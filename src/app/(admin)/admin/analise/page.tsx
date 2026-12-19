import { createClient } from "@/lib/supabase/server";
import { AnaliseInicio } from "@/components/analise-perfil/paginas";

// A busca na Apify leva ate ~90s: a acao do formulario roda nesta pagina.
export const maxDuration = 180;

export default async function AdminAnalisePage() {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, full_name");
  const nomes = Object.fromEntries((data ?? []).map((p) => [p.id, p.full_name]));
  return <AnaliseInicio base="/admin/analise" nomes={nomes} />;
}
