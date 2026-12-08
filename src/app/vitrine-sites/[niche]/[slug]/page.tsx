import { notFound } from "next/navigation";
import { getModeloPublico } from "@/lib/data/vitrine";
import { nicheSlug } from "@/lib/niche-slug";
import { VITRINE_SITES_REGISTRY } from "../../registry";

// Rota publica (sites.agenciawecare.com.br/<nicho>/<slug>) pros modelos que
// a gente ja montou de verdade — ver src/proxy.ts (reescreve esse dominio
// pra /vitrine-sites) e src/app/vitrine-sites/registry.tsx.
export default async function VitrineSitePage({ params }: { params: Promise<{ niche: string; slug: string }> }) {
  const { niche, slug } = await params;
  const modelo = await getModeloPublico(slug);
  if (!modelo) notFound();
  if (nicheSlug(modelo.niche) !== niche) notFound();

  const render = VITRINE_SITES_REGISTRY[slug];
  if (!render) notFound();

  return render();
}
