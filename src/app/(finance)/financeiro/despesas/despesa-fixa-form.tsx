"use client";

import { useActionState, useEffect } from "react";
import { DESPESA_CATEGORIAS } from "@/lib/despesas-categorias";
import type { FormState } from "./actions";
import { criarDespesaFixaAction } from "./actions";

const inputClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary";

export function DespesaFixaForm({ onSaved }: { onSaved?: () => void }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(criarDespesaFixaAction, undefined);

  useEffect(() => {
    if (state?.success) onSaved?.();
  }, [state?.success, onSaved]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Descrição</label>
        <input name="descricao" required placeholder="Ex: Aluguel do escritório" className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Categoria</label>
          <select name="categoria" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Selecione...
            </option>
            {DESPESA_CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Valor mensal</label>
          <input type="number" step="0.01" min="0" name="valorPadrao" required className={inputClass} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Dia do vencimento</label>
        <input type="number" min="1" max="28" name="diaVencimento" required defaultValue={10} className={inputClass} />
        <p className="text-xs text-muted">Todo mês, a despesa já nasce &quot;a pagar&quot; nesse dia.</p>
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
