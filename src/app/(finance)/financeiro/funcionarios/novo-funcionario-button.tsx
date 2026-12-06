"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { criarFuncionarioAction } from "./actions";
import { FuncionarioForm } from "./funcionario-form";

export function NovoFuncionarioButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground">
        + Novo funcionário
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Novo funcionário">
        <FuncionarioForm
          action={criarFuncionarioAction}
          onSaved={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </Modal>
    </>
  );
}
