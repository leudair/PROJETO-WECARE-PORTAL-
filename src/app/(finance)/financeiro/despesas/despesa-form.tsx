"use client";

import { useActionState, useEffect, useState } from "react";
import { DESPESA_CATEGORIAS } from "@/lib/despesas-categorias";
import type { FormState } from "./actions";

const inputClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary";

function hoje() {
  return new Date().toISOString().slice(0, 10);
}

type Defaults = {
  descricao: string;
  categoria: string;
  valor: number;
  status: string;
  vencimento: string | null;
  data_pagamento: string | null;
  observacao: string | null;
};

export function DespesaForm({
  action,
  defaultValues,
  onSaved,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  defaultValues?: Defaults;
  onSaved?: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [status, setStatus] = useState<"a_pagar" | "pago">(defaultValues?.status === "pago" ? "pago" : "a_pagar");

  useEffect(() => {
    if (state?.success) onSaved?.();
  }, [state?.success, onSaved]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Descrição</label>
        <input name="descricao" required defaultValue={defaultValues?.descricao} placeholder="Ex: Mercado do escritório" className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Categoria</label>
          <select name="categoria" required defaultValue={defaultValues?.categoria ?? ""} className={inputClass}>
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
          <label className="text-xs font-semibold text-foreground">Valor</label>
          <input type="number" step="0.01" min="0" name="valor" required defaultValue={defaultValues?.valor} className={inputClass} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Status</label>
        <div className="flex gap-5">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="radio"
              name="status"
              value="a_pagar"
              checked={status === "a_pagar"}
              onChange={() => setStatus("a_pagar")}
              className="h-4 w-4"
            />
            A pagar
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="radio" name="status" value="pago" checked={status === "pago"} onChange={() => setStatus("pago")} className="h-4 w-4" />
            Pago
          </label>
        </div>
      </div>

      {status === "a_pagar" ? (
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Vencimento</label>
          <input type="date" name="vencimento" defaultValue={defaultValues?.vencimento ?? ""} className={inputClass} />
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Data do pagamento</label>
          <input type="date" name="dataPagamento" defaultValue={defaultValues?.data_pagamento ?? hoje()} className={inputClass} />
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Observação</label>
        <textarea name="observacao" rows={2} defaultValue={defaultValues?.observacao ?? ""} className={inputClass} />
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
