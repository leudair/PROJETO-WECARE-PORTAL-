"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/modal";
import { enviarContaPagaAction } from "./actions";

const inputClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary";

function hoje() {
  return new Date().toISOString().slice(0, 10);
}

export function EnviarContaPagaButton({ mesChave }: { mesChave: string }) {
  const [open, setOpen] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const router = useRouter();

  async function salvar(formData: FormData) {
    setErro(null);
    setEnviando(true);
    try {
      await enviarContaPagaAction(mesChave, formData);
      setOpen(false);
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível enviar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground">
        + Enviar comprovante
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Enviar comprovante de conta paga">
        <form action={salvar} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Data do pagamento</label>
            <input type="date" name="dataPagamento" required defaultValue={hoje()} className={inputClass} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Arquivo (PDF ou foto)</label>
            <input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" required className={inputClass} />
          </div>

          {erro && <p className="text-sm text-red-400">{erro}</p>}

          <button
            type="submit"
            disabled={enviando}
            className="btn-glossy w-full rounded-lg py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            {enviando ? "Enviando..." : "Salvar"}
          </button>
        </form>
      </Modal>
    </>
  );
}
