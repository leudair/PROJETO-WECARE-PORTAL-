import Image from "next/image";
import { notFound } from "next/navigation";
import { getModeloPublico } from "@/lib/data/vitrine";

// Pagina publica (sem login) pro cliente ver a demonstracao com a cara da
// WeCare, em vez de um link cru do uberdesigner.ai — o link que ele recebe
// no WhatsApp e so "portalwecare.com.br/demo/<slug>". A demonstracao em si
// continua sendo so o link publico do UberDesigner, mostrada dentro de um
// iframe; se o site deles bloquear ser exibido em iframe algum dia, o botao
// "Abrir em nova aba" continua funcionando como caminho alternativo.
export default async function DemoPublicaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const modelo = await getModeloPublico(slug);
  if (!modelo) notFound();

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <Image src="/icon.png" alt="WeCare" width={28} height={28} className="h-7 w-7 rounded-lg object-contain" />
          <div>
            <p className="text-sm font-bold text-foreground">WeCare</p>
            <p className="text-xs text-muted">{modelo.title}</p>
          </div>
        </div>
        <a
          href={modelo.demo_url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-2"
        >
          Abrir em nova aba ↗
        </a>
      </header>
      <iframe src={modelo.demo_url} title={modelo.title} className="min-h-0 flex-1 border-0" />
    </div>
  );
}
