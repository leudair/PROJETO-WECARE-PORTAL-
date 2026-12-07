"use client";

import { useRouter } from "next/navigation";
import { DESPESA_CATEGORIAS } from "@/lib/despesas-categorias";

export function CategoriaFiltro({ categoria, buildHref }: { categoria?: string; buildHref: (categoria: string | undefined) => string }) {
  const router = useRouter();

  return (
    <select
      defaultValue={categoria ?? ""}
      onChange={(e) => router.push(buildHref(e.target.value || undefined))}
      className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-foreground"
    >
      <option value="">Todas as categorias</option>
      {DESPESA_CATEGORIAS.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}
