"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { alternarDespesaFixaAtivaAction } from "./actions";
import { DespesaFixaForm } from "./despesa-fixa-form";

type DespesaFixa = {
  id: string;
  descricao: string;
  categoria: string;
  valor_padrao: number;
  dia_vencimento: number;
  ativa: boolean;
};

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function DespesasFixasSection({ fixas }: { fixas: DespesaFixa[] }) {
  const [open, setOpen] = useState(false);
  const [carregandoId, setCarregandoId] = useState<string | null>(null);
  const router = useRouter();

  async function alternar(id: string, ativa: boolean) {
    setCarregandoId(id);
    try {
      await alternarDespesaFixaAtivaAction(id, ativa);
      router.refresh();
    } finally {
      setCarregandoId(null);
    }
  }

  return (
    <div className="card-glass p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-foreground">Despesas fixas</h2>
          <p className="text-xs text-muted">Aluguel, internet, ferramentas — geram uma ocorrência &quot;a pagar&quot; todo mês automaticamente.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-2">
          + Nova fixa
        </button>
      </div>

      {fixas.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Nenhuma despesa fixa cadastrada ainda.</p>
      ) : (
        <div className="mt-4 space-y-2">
          {fixas.map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{f.descricao}</p>
                <p className="text-xs text-muted">
                  {f.categoria} · {formatCurrency(f.valor_padrao)} · todo dia {f.dia_vencimento}
                </p>
              </div>
              <button
                type="button"
                onClick={() => alternar(f.id, !f.ativa)}
                disabled={carregandoId === f.id}
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${f.ativa ? "bg-green-500/15 text-green-400" : "bg-surface-2 text-muted"}`}
              >
                {f.ativa ? "Ativa" : "Inativa"}
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Nova despesa fixa">
        <DespesaFixaForm
          onSaved={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </Modal>
    </div>
  );
}
