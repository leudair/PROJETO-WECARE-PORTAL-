"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/modal";
import { EditEmployeeForm } from "./edit-button";
import { DeleteEmployeePanel } from "./delete-button";
import { NoticeForm } from "./notice-form";

type Pessoa = {
  id: string;
  fullName: string;
  email: string;
  whatsappNumber: string;
  role: string;
  monthlyGoal: number | null;
};

// Botao "Enviar aviso" do cartao (abre uma janela com o formulario).
export function AvisoBotao({ pessoa }: { pessoa: Pessoa }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
      >
        Enviar aviso
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Aviso para ${pessoa.fullName}`}>
        <NoticeForm employeeId={pessoa.id} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

// Menu "⋯" com as acoes menos usadas: exportar, editar e excluir.
export function MenuAcoes({
  pessoa,
  podeExportar,
  canSetElevatedRole,
}: {
  pessoa: Pessoa;
  podeExportar: boolean;
  canSetElevatedRole: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const [janela, setJanela] = useState<null | "editar" | "excluir">(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    function fora(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false);
    }
    function tecla(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [menu]);

  const item = "block w-full px-4 py-2 text-left text-sm text-foreground hover:bg-surface-2";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Mais ações"
        aria-expanded={menu}
        onClick={() => setMenu((v) => !v)}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg leading-none text-muted hover:bg-surface-2 hover:text-foreground"
      >
        ⋯
      </button>
      {menu && (
        <div className="absolute right-0 top-9 z-20 w-48 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-xl">
          {podeExportar && (
            <>
              <a href={`/api/admin/export?employeeId=${pessoa.id}&format=csv`} className={item}>
                Exportar CSV
              </a>
              <a href={`/api/admin/export?employeeId=${pessoa.id}&format=txt`} className={item}>
                Exportar TXT
              </a>
              <div className="my-1 border-t border-border" />
            </>
          )}
          <button
            type="button"
            className={item}
            onClick={() => {
              setMenu(false);
              setJanela("editar");
            }}
          >
            Editar
          </button>
          <button
            type="button"
            className={`${item} !text-red-500`}
            onClick={() => {
              setMenu(false);
              setJanela("excluir");
            }}
          >
            Excluir
          </button>
        </div>
      )}
      <Modal open={janela === "editar"} onClose={() => setJanela(null)} title={`Editar ${pessoa.fullName}`}>
        <EditEmployeeForm
          employeeId={pessoa.id}
          fullName={pessoa.fullName}
          email={pessoa.email}
          whatsappNumber={pessoa.whatsappNumber}
          role={pessoa.role}
          monthlyGoal={pessoa.monthlyGoal}
          canSetElevatedRole={canSetElevatedRole}
          onDone={() => setJanela(null)}
        />
      </Modal>
      <Modal open={janela === "excluir"} onClose={() => setJanela(null)} title="Excluir acesso">
        {janela === "excluir" && (
          <DeleteEmployeePanel
            employeeId={pessoa.id}
            employeeName={pessoa.fullName}
            onCancel={() => setJanela(null)}
          />
        )}
      </Modal>
    </div>
  );
}
