import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getModeloPublico } from "@/lib/data/vitrine";
import { isVitrineSitesUrl } from "@/lib/vitrine-sites-hosts";

// Pagina publica (sem login) pro cliente ver a demonstracao com a cara da
// WeCare — o link que ele recebe no WhatsApp e so "portalwecare.com.br/demo/
// <slug>", nunca um link do uberdesigner.ai.
//
// Modelo ja remontado de verdade (demo_url no nosso dominio da Vitrine):
// manda direto pra la, ja que e o site de verdade, sem nada do UberDesigner.
// Modelo que ainda nao foi remontado: NUNCA mostra nem linka o demo_url cru
// do UberDesigner aqui (nem em iframe, nem em "abrir em nova aba") — so um
// aviso de que o modelo esta sendo preparado. Ver o comentario em
// src/lib/data/vitrine.ts sobre a licenca do UberDesigner.
export default async function DemoPublicaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const modelo = await getModeloPublico(slug);
  if (!modelo) notFound();

  if (isVitrineSitesUrl(modelo.demo_url)) redirect(modelo.demo_url);

  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <Image src="/icon.png" alt="WeCare" width={44} height={44} className="h-11 w-11 rounded-xl object-contain" />
      <div className="space-y-1.5">
        <p className="text-lg font-bold text-foreground">{modelo.title}</p>
        <p className="text-sm text-muted">Esse modelo ainda está sendo preparado pela nossa equipe.</p>
        <p className="text-sm text-muted">Fale com quem te mandou esse link pra saber mais.</p>
      </div>
    </div>
  );
}
