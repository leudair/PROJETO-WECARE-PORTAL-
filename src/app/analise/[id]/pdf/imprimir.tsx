"use client";

import { useEffect } from "react";

// Abre a janela de impressao do navegador ("Salvar como PDF") assim que a pagina carrega.
export function Imprimir() {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="no-print mb-6 flex items-center justify-between rounded-xl border border-border bg-surface-2/60 p-4 text-sm">
      <span className="text-muted">Na janela que abriu, escolha <b className="text-foreground">Salvar como PDF</b>.</span>
      <button type="button" onClick={() => window.print()} className="btn-glossy rounded-lg px-4 py-2 text-xs font-bold text-primary-foreground">
        Salvar PDF
      </button>
    </div>
  );
}
