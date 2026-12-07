"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { criarModeloAction } from "./actions";
import { ModeloForm } from "./modelo-form";

export function NovoModeloButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground">
        + Novo modelo
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Novo modelo">
        <ModeloForm
          action={criarModeloAction}
          onSaved={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </Modal>
    </>
  );
}
