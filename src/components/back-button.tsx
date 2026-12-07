"use client";

import { useRouter } from "next/navigation";

// Sempre volta pra pagina de onde a pessoa veio (historico do navegador), nao
// pra um destino fixo — assim funciona nao importa por onde ela entrou.
export function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="flex items-center gap-1 text-xs text-muted hover:text-foreground"
    >
      ← Voltar
    </button>
  );
}
