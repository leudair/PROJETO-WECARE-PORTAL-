"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { criarDespesaAction } from "./actions";
import { DespesaForm } from "./despesa-form";

export function RegistrarDespesaButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground">
        + Registrar despesa
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Registrar despesa">
        <DespesaForm
          action={criarDespesaAction}
          onSaved={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </Modal>
    </>
  );
}
