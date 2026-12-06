"use client";

import { useActionState, useEffect } from "react";
import type { FormState } from "./actions";

const inputClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary";

export function FuncionarioForm({
  action,
  defaultValues,
  onSaved,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  defaultValues?: {
    nome: string;
    codigo_vendedora: string | null;
    cargo: string | null;
    data_entrada: string | null;
    data_saida: string | null;
    observacao: string | null;
  };
  onSaved?: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  useEffect(() => {
    if (state?.success) onSaved?.();
  }, [state?.success, onSaved]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Nome</label>
        <input name="nome" required defaultValue={defaultValues?.nome} className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Código (ex: W3)</label>
          <input name="codigoVendedora" defaultValue={defaultValues?.codigo_vendedora ?? ""} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Cargo</label>
          <input name="cargo" defaultValue={defaultValues?.cargo ?? ""} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Data de entrada</label>
          <input type="date" name="dataEntrada" defaultValue={defaultValues?.data_entrada ?? ""} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Data de saída</label>
          <input type="date" name="dataSaida" defaultValue={defaultValues?.data_saida ?? ""} className={inputClass} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Observação</label>
        <textarea name="observacao" rows={3} defaultValue={defaultValues?.observacao ?? ""} className={inputClass} />
      </div>

      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-400">{state.success}</p>}

      <button
        type="submit"
        disabled={pending}
        className="btn-glossy w-full rounded-lg py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
