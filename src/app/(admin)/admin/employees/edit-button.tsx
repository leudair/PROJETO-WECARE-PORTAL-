"use client";

import { useActionState } from "react";
import { updateEmployeeAction } from "./actions";

export function EditEmployeeForm({
  employeeId,
  fullName,
  email,
  whatsappNumber,
  role,
  monthlyGoal,
  canSetElevatedRole,
  onDone,
}: {
  employeeId: string;
  fullName: string;
  email: string;
  whatsappNumber: string;
  role: string;
  monthlyGoal: number | null;
  canSetElevatedRole: boolean;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(updateEmployeeAction, undefined);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="employeeId" value={employeeId} />

      <div className="space-y-0.5">
        <label className="text-xs font-medium text-muted">Nome</label>
        <input
          name="fullName"
          defaultValue={fullName}
          required
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-0.5">
        <label className="text-xs font-medium text-muted">Email</label>
        <input
          type="email"
          name="email"
          defaultValue={email}
          required
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-0.5">
        <label className="text-xs font-medium text-muted">WhatsApp</label>
        <input
          name="whatsappNumber"
          defaultValue={whatsappNumber}
          required
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-0.5">
        <label className="text-xs font-medium text-muted">Papel</label>
        <select
          name="role"
          defaultValue={role}
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        >
          <option value="employee">Funcionário</option>
          {canSetElevatedRole && <option value="manager">Gerente</option>}
          {canSetElevatedRole && <option value="financeiro">Financeiro</option>}
        </select>
      </div>

      <div className="space-y-0.5">
        <label className="text-xs font-medium text-muted">Meta mensal (R$, opcional)</label>
        <input
          type="number"
          name="monthlyGoal"
          min="0"
          step="0.01"
          defaultValue={monthlyGoal ?? ""}
          placeholder="Sem meta definida"
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-0.5">
        <label className="text-xs font-medium text-muted">Nova senha (opcional)</label>
        <input
          type="text"
          name="password"
          placeholder="Deixe em branco pra manter"
          minLength={8}
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="btn-glossy rounded-lg px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
        >
          {pending ? "Salvando..." : "Salvar"}
        </button>
        <button type="button" onClick={onDone} className="text-sm text-muted hover:text-foreground">
          Cancelar
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.success && <p className="text-xs text-green-600">{state.success}</p>}
    </form>
  );
}
