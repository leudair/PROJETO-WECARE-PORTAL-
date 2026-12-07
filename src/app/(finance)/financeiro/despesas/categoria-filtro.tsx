"use client";

import { useRouter } from "next/navigation";
import { DESPESA_CATEGORIAS } from "@/lib/despesas-categorias";

export function CategoriaFiltro({ mes, status, categoria }: { mes: string; status?: string; categoria?: string }) {
  const router = useRouter();

  function onChange(novaCategoria: string) {
    const params = new URLSearchParams();
    params.set("mes", mes);
    if (status) params.set("status", status);
    if (novaCategoria) params.set("categoria", novaCategoria);
    router.push(`?${params.toString()}`);
  }

  return (
    <select
      defaultValue={categoria ?? ""}
      onChange={(e) => onChange(e.target.value)}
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
