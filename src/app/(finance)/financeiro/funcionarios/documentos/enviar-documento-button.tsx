"use client";

import { useState } from "react";
import { Modal } from "@/components/modal";
import { UploadRapidoForm } from "./upload-rapido-form";

export function EnviarDocumentoButton({ funcionarios }: { funcionarios: { id: string; nome: string }[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground">
        + Enviar documento
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Enviar documento">
        <UploadRapidoForm funcionarios={funcionarios} onSaved={() => setOpen(false)} />
      </Modal>
    </>
  );
}
