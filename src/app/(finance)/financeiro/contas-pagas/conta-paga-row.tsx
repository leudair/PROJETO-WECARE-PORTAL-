"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { baixarContaPagaAction, excluirContaPagaAction } from "./actions";

type ContaPaga = {
  id: string;
  data_pagamento: string;
  nome_arquivo: string;
};

function formatData(data: string) {
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

export function ContaPagaRow({ conta }: { conta: ContaPaga }) {
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function ver() {
    setCarregando(true);
    try {
      const url = await baixarContaPagaAction(conta.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Não foi possível abrir o arquivo.");
    } finally {
      setCarregando(false);
    }
  }

  async function excluir() {
    if (!confirm(`Excluir o comprovante "${conta.nome_arquivo}"? Não tem como desfazer.`)) return;
    setCarregando(true);
    try {
      await excluirContaPagaAction(conta.id);
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  return (
    <tr className="border-t border-border hover:bg-surface-2/60">
      <td className="px-5 py-3 font-medium text-foreground">{conta.nome_arquivo}</td>
      <td className="px-5 py-3 text-muted">{formatData(conta.data_pagamento)}</td>
      <td className="px-5 py-3 text-right text-xs">
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={ver} disabled={carregando} className="font-medium text-primary hover:underline disabled:opacity-50">
            Ver
          </button>
          <button type="button" onClick={excluir} disabled={carregando} className="font-medium text-red-400 hover:underline disabled:opacity-50">
            Excluir
          </button>
        </div>
      </td>
    </tr>
  );
}
