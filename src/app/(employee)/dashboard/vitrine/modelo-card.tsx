"use client";

import { useState } from "react";
import { isVitrineSitesUrl } from "@/lib/vitrine-sites-hosts";

type Modelo = {
  id: string;
  slug: string;
  title: string;
  niche: string;
  description: string;
  demo_url: string;
  image_url: string | null;
  price_hint: string | null;
  notes: string | null;
  highlight: boolean;
};

// Link que vai pro cliente: nunca o link cru do uberdesigner.ai. Modelo ja
// montado de verdade (demo_url aponta pro nosso dominio da Vitrine) usa o
// link direto; o resto continua no fallback /demo/<slug> (iframe) — ver
// src/app/demo/[slug]/page.tsx e src/app/vitrine-sites/registry.tsx.
function linkParaCliente(slug: string, demoUrl: string) {
  if (isVitrineSitesUrl(demoUrl)) return demoUrl;
  return `https://portalwecare.com.br/demo/${slug}`;
}

function mensagemWhatsapp(link: string) {
  return (
    `Olá! Separei um modelo de site que combina com o seu negócio. Dá uma olhada (funciona no celular também): ${link}\n\n` +
    `Esse é um ponto de partida: adaptamos cores, textos, fotos e informações para a sua marca. O que achou?`
  );
}

export function ModeloCard({ modelo }: { modelo: Modelo }) {
  const [copiado, setCopiado] = useState(false);
  const [mostrarNotas, setMostrarNotas] = useState(false);
  const link = linkParaCliente(modelo.slug, modelo.demo_url);

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // clipboard indisponivel (ex: http sem permissao) — ignora
    }
  }

  return (
    <div className="card-glass flex flex-col overflow-hidden">
      <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-surface-2 to-surface">
        {modelo.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- capa vem de URL publica do Supabase Storage, fora do dominio configurado no next/image
          <img src={modelo.image_url} alt={modelo.title} className="h-full w-full object-cover" />
        ) : (
          <span className="px-4 text-center text-sm font-semibold text-muted">{modelo.title}</span>
        )}
        <div className="absolute left-2 top-2 flex gap-1.5">
          <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">{modelo.niche}</span>
          {modelo.highlight && (
            <span className="rounded-full bg-gradient-to-r from-[#e8ce7a] to-[#c9a227] px-2 py-0.5 text-[10px] font-bold text-black">
              Destaque
            </span>
          )}
        </div>
        {modelo.notes && (
          <button
            type="button"
            onClick={() => setMostrarNotas((v) => !v)}
            title="Observações internas"
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs font-bold text-white backdrop-blur hover:bg-black/80"
          >
            i
          </button>
        )}
      </div>

      {mostrarNotas && modelo.notes && (
        <div className="border-b border-border bg-surface-2 px-4 py-2 text-xs text-muted">{modelo.notes}</div>
      )}

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold text-foreground">{modelo.title}</h3>
        <p className="line-clamp-3 flex-1 text-sm text-muted">{modelo.description}</p>
        {modelo.price_hint && <p className="text-xs font-semibold text-primary">{modelo.price_hint}</p>}

        <div className="mt-2 flex flex-col gap-2">
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-glossy w-full rounded-lg py-2 text-center text-sm font-bold text-primary-foreground"
          >
            Ver demonstração
          </a>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={copiarLink}
              className="flex-1 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-2"
            >
              {copiado ? "Link copiado!" : "Copiar link"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(mensagemWhatsapp(link))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-lg border border-border px-3 py-2 text-center text-xs font-medium text-foreground hover:bg-surface-2"
            >
              Enviar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
