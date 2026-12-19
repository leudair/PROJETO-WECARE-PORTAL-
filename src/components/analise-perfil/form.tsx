"use client";

import { useActionState } from "react";
import { analisarPerfilAction } from "@/lib/actions/analise-perfil";

export function AnaliseForm({ base, inicial = "" }: { base: "/admin/analise" | "/dashboard/analise"; inicial?: string }) {
  const [state, formAction, pending] = useActionState(analisarPerfilAction, undefined);
  return (
    <form action={formAction} className="card-glass space-y-3 p-5 sm:p-6">
      <input type="hidden" name="base" value={base} />
      <label htmlFor="usuario" className="text-sm font-bold text-foreground">
        @ do Instagram do cliente
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">@</span>
          <input
            id="usuario"
            name="usuario"
            defaultValue={inicial}
            required
            autoComplete="off"
            placeholder="perfil.do.cliente ou link do Instagram"
            className="w-full rounded-lg border border-border py-2.5 pl-8 pr-3 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="btn-glossy rounded-lg px-6 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
        >
          {pending ? "Analisando..." : "Analisar perfil"}
        </button>
      </div>
      {pending ? (
        <p className="text-xs text-muted">
          Buscando os dados reais do perfil e dos últimos Reels. Leva de 30 a 90 segundos, não feche a página.
        </p>
      ) : (
        <p className="text-xs text-muted">Só perfis abertos (públicos). Nenhuma senha do cliente é usada.</p>
      )}
      {state?.error && <p className="text-sm font-semibold text-red-400">{state.error}</p>}
    </form>
  );
}
