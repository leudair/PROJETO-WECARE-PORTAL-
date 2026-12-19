"use client";

import { useState } from "react";
import { Modal } from "@/components/modal";
import { EmployeeForm } from "./employee-form";

export function NovoAcessoBotao({ canCreateManager }: { canCreateManager: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground"
      >
        + Novo acesso
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Novo acesso">
        <EmployeeForm canCreateManager={canCreateManager} />
      </Modal>
    </>
  );
}
