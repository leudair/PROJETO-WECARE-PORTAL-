"use client";

import { useActionState, useEffect, useState } from "react";
import { deleteEmployeeAction, getDeletionImpactAction } from "./actions";

type Impact = { contactsCount: number; financialEntriesCount: number };

export function DeleteEmployeePanel({
  employeeId,
  employeeName,
  onCancel,
}: {
  employeeId: string;
  employeeName: string;
  onCancel: () => void;
}) {
  const [impact, setImpact] = useState<Impact | null>(null);
  const [typedName, setTypedName] = useState("");
  const [state, formAction, pending] = useActionState(deleteEmployeeAction.bind(null, employeeId), undefined);

  useEffect(() => {
    let ativo = true;
    getDeletionImpactAction(employeeId).then((r) => {
      if (ativo) setImpact(r);
    });
    return () => {
      ativo = false;
    };
  }, [employeeId]);

  if (!impact) return <p className="text-sm text-muted">Verificando os dados dessa conta...</p>;

  const hasData = impact.contactsCount > 0 || impact.financialEntriesCount > 0;
  const confirmed = typedName.trim().toLowerCase() === employeeName.trim().toLowerCase();

  return (
    <div className="rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm">
      <p className="font-semibold text-red-700 dark:text-red-400">Excluir &quot;{employeeName}&quot;?</p>
      {hasData ? (
        <p className="mt-1 text-red-700 dark:text-red-400">
          Essa conta tem <strong>{impact.contactsCount}</strong> cliente(s)/lead(s) e{" "}
          <strong>{impact.financialEntriesCount}</strong> lançamento(s) financeiro(s). Tudo isso será apagado
          permanentemente junto com a conta.
        </p>
      ) : (
        <p className="mt-1 text-muted">Essa conta ainda não tem dados cadastrados.</p>
      )}
      <label className="mt-2 block text-muted">
        Digite <strong>{employeeName}</strong> pra confirmar:
      </label>
      <input
        value={typedName}
        onChange={(e) => setTypedName(e.target.value)}
        className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm"
      />
      <form action={formAction} className="mt-3 flex items-center gap-3">
        <button
          type="submit"
          disabled={!confirmed || pending}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
        >
          {pending ? "Excluindo..." : "Confirmar exclusão"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm text-muted hover:text-foreground"
        >
          Cancelar
        </button>
      </form>
      {state?.error && <p className="mt-1 text-red-700 dark:text-red-400">{state.error}</p>}
    </div>
  );
}
