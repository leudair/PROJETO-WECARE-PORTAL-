import Link from "next/link";
import { listModelos } from "@/lib/data/vitrine";
import { NICHOS } from "@/lib/vitrine-nichos";
import { BackButton } from "@/components/back-button";
import { ModeloCard } from "./modelo-card";

export default async function VitrinePage({
  searchParams,
}: {
  searchParams: Promise<{ nicho?: string; busca?: string }>;
}) {
  const { nicho: nichoParam, busca } = await searchParams;
  const niche = NICHOS.find((n) => n === nichoParam);
  const modelos = await listModelos({ niche, busca });

  const query = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    if (niche) params.set("nicho", niche);
    if (busca) params.set("busca", busca);
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "") params.delete(k);
      else params.set(k, v);
    }
    const s = params.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="space-y-6">
      <div>
        <BackButton />
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Vitrine de Sites</h1>
        <p className="mt-1 text-sm text-muted">Escolha um modelo e envie a demonstração para o cliente.</p>
      </div>

      <div className="space-y-3">
        <form className="flex items-center gap-2">
          {niche && <input type="hidden" name="nicho" value={niche} />}
          <input
            type="search"
            name="busca"
            defaultValue={busca ?? ""}
            placeholder="Buscar por nome, nicho ou descrição"
            className="w-full max-w-sm rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-foreground placeholder:text-muted"
          />
          <button type="submit" className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
            Buscar
          </button>
        </form>

        <nav className="barra-vidro">
          <Link href={query({ nicho: undefined })} className={!niche ? "ativo" : ""}>
            Todos
          </Link>
          {NICHOS.map((n) => (
            <Link key={n} href={query({ nicho: n })} className={niche === n ? "ativo" : ""}>
              {n}
            </Link>
          ))}
        </nav>
      </div>

      {modelos.length === 0 ? (
        <div className="card-glass p-8 text-center text-sm text-muted">Nenhum modelo encontrado para esse filtro.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modelos.map((modelo) => (
            <ModeloCard key={modelo.id} modelo={modelo} />
          ))}
        </div>
      )}
    </div>
  );
}
