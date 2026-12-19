"use client";

import { useActionState, useState } from "react";
import { sendNoticeAction } from "./actions";

export function NoticeForm({ employeeId, onDone }: { employeeId: string; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(sendNoticeAction, undefined);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="employeeId" value={employeeId} />
      <textarea
        name="message"
        required
        maxLength={500}
        rows={4}
        placeholder="Mensagem para essa pessoa..."
        className="w-full rounded-md border border-border px-3 py-2 text-sm"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="btn-glossy rounded-lg px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
        >
          {pending ? "Enviando..." : "Enviar aviso"}
        </button>
        <button type="button" onClick={onDone} className="text-sm text-muted hover:text-foreground">
          Fechar
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.success && <p className="text-xs text-green-600">{state.success}</p>}
    </form>
  );
}

// Link "Enviar aviso" que abre o formulario no lugar (usado na ficha da funcionaria).
export function NoticeToggle({ employeeId }: { employeeId: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-primary underline hover:text-foreground">
        Enviar aviso
      </button>
    );
  }
  return <NoticeForm employeeId={employeeId} onDone={() => setOpen(false)} />;
}
