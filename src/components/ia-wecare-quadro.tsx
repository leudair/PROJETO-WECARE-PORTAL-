"use client";

import { useState } from "react";

// IA WeCare aberta dentro do proprio painel (quadro), com o link pronto para mandar ao cliente.
export function IaWecareQuadro({ url }: { url: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="card-glass flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Seu link para o cliente</p>
          <p className="truncate text-sm font-semibold text-foreground">{url}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={copiar} className="btn-vidro btn-vidro-ativo">
            {copiado ? "Link copiado ✓" : "Copiar link para o cliente"}
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-vidro">
            Abrir em nova aba ↗
          </a>
        </div>
      </div>
      <iframe
        src={url}
        title="IA WeCare"
        className="h-[calc(100vh-14rem)] min-h-[560px] w-full rounded-2xl border border-border bg-black"
        allow="clipboard-write"
      />
    </div>
  );
}
