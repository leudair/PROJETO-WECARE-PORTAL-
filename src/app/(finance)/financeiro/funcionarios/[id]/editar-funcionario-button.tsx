"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { atualizarFuncionarioAction } from "../actions";
import { FuncionarioForm } from "../funcionario-form";

export function EditarFuncionarioButton({
  funcionario,
}: {
  funcionario: {
    id: string;
    nome: string;
    codigo_vendedora: string | null;
    cargo: string | null;
    data_entrada: string | null;
    data_saida: string | null;
    observacao: string | null;
  };
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const action = atualizarFuncionarioAction.bind(null, funcionario.id);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-surface-2"
      >
        Editar
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Editar funcionário">
        <FuncionarioForm
          action={action}
          defaultValues={funcionario}
          onSaved={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </Modal>
    </>
  );
}
