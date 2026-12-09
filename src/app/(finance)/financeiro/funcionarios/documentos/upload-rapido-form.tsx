"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { enviarDocumentoRapidoAction } from "../actions";

const inputClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary";

export function UploadRapidoForm({ funcionarios, onSaved }: { funcionarios: { id: string; nome: string }[]; onSaved?: () => void }) {
  const [state, formAction, pending] = useActionState(enviarDocumentoRapidoAction, undefined);
  const [tipo, setTipo] = useState("documento");
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      router.refresh();
      onSaved?.();
    }
  }, [state?.success, router, onSaved]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Funcionária</label>
        <select name="funcionarioId" required defaultValue="" className={inputClass}>
          <option value="" disabled>
            Selecione...
          </option>
          {funcionarios.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Tipo</label>
        <select name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className={inputClass}>
          <option value="atestado">Atestado</option>
          <option value="contrato">Contrato</option>
          <option value="documento">Documento</option>
          <option value="advertencia">Advertência</option>
          <option value="outro">Outro</option>
        </select>
      </div>

      {tipo === "atestado" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Início</label>
            <input type="date" name="dataInicio" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Fim</label>
            <input type="date" name="dataFim" className={inputClass} />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Arquivo</label>
        <input
          type="file"
          name="file"
          required
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-surface-2 file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">Observação</label>
        <textarea name="observacao" rows={2} className={inputClass} />
      </div>

      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-400">{state.success}</p>}

      <button
        type="submit"
        disabled={pending}
        className="btn-glossy w-full rounded-lg py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Enviando..." : "Enviar"}
      </button>
    </form>
  );
}
