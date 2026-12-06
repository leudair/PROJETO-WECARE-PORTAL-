"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { baixarDocumentoAction, excluirDocumentoAction } from "../actions";

export function DocumentoRow({ funcionarioId, documentoId }: { funcionarioId: string; documentoId: string }) {
  const [baixando, setBaixando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const router = useRouter();

  async function baixar() {
    setBaixando(true);
    try {
      const url = await baixarDocumentoAction(documentoId);
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setBaixando(false);
    }
  }

  async function excluir() {
    if (!confirm("Excluir esse documento? Não tem como desfazer.")) return;
    setExcluindo(true);
    try {
      await excluirDocumentoAction(funcionarioId, documentoId);
      router.refresh();
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <div className="flex items-center justify-end gap-3 text-xs">
      <button type="button" onClick={baixar} disabled={baixando} className="font-medium text-primary hover:underline disabled:opacity-50">
        {baixando ? "Abrindo..." : "Baixar"}
      </button>
      <button type="button" onClick={excluir} disabled={excluindo} className="font-medium text-red-400 hover:underline disabled:opacity-50">
        {excluindo ? "..." : "Excluir"}
      </button>
    </div>
  );
}
