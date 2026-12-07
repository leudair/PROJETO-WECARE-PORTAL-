"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/modal";
import {
  atualizarDespesaAction,
  baixarComprovanteAction,
  enviarComprovanteAction,
  excluirDespesaAction,
  marcarDespesaPagaAction,
} from "./actions";
import { DespesaForm } from "./despesa-form";

type Despesa = {
  id: string;
  descricao: string;
  categoria: string;
  valor: number;
  status: string;
  vencimento: string | null;
  data_pagamento: string | null;
  comprovante_path: string | null;
  observacao: string | null;
  despesa_fixa_id: string | null;
};

function formatData(data: string | null) {
  if (!data) return "—";
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function DespesaRow({ despesa }: { despesa: Despesa }) {
  const [editando, setEditando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const editarAction = atualizarDespesaAction.bind(null, despesa.id);

  async function marcarPago() {
    setCarregando(true);
    try {
      await marcarDespesaPagaAction(despesa.id, new Date().toISOString().slice(0, 10));
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  async function enviarComprovante(file: File) {
    setCarregando(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      await enviarComprovanteAction(despesa.id, formData);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Não foi possível enviar o comprovante.");
    } finally {
      setCarregando(false);
    }
  }

  async function baixarComprovante() {
    setCarregando(true);
    try {
      const url = await baixarComprovanteAction(despesa.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Não foi possível abrir o comprovante.");
    } finally {
      setCarregando(false);
    }
  }

  async function excluir() {
    if (!confirm(`Excluir a despesa "${despesa.descricao}"? Não tem como desfazer.`)) return;
    setCarregando(true);
    try {
      await excluirDespesaAction(despesa.id);
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  return (
    <tr className="border-t border-border hover:bg-surface-2/60">
      <td className="px-5 py-3 font-medium text-foreground">
        {despesa.descricao}
        {despesa.despesa_fixa_id && <span className="ml-1.5 text-[10px] font-semibold uppercase text-muted">fixa</span>}
      </td>
      <td className="px-5 py-3 text-muted">{despesa.categoria}</td>
      <td className="px-5 py-3 text-right font-semibold text-foreground">{formatCurrency(despesa.valor)}</td>
      <td className="px-5 py-3">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            despesa.status === "pago" ? "bg-green-500/15 text-green-400" : "bg-amber-500/15 text-amber-400"
          }`}
        >
          {despesa.status === "pago" ? "Pago" : "A pagar"}
        </span>
      </td>
      <td className="px-5 py-3 text-muted">{despesa.status === "pago" ? formatData(despesa.data_pagamento) : formatData(despesa.vencimento)}</td>
      <td className="px-5 py-3">
        {despesa.comprovante_path ? (
          <button type="button" onClick={baixarComprovante} disabled={carregando} className="text-xs font-medium text-primary hover:underline">
            Ver
          </button>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={carregando}
            className="text-xs font-medium text-muted hover:text-foreground"
          >
            + anexar
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) enviarComprovante(file);
            e.target.value = "";
          }}
        />
      </td>
      <td className="px-5 py-3 text-right text-xs">
        <div className="flex items-center justify-end gap-3">
          {despesa.status === "a_pagar" && (
            <button type="button" onClick={marcarPago} disabled={carregando} className="font-medium text-green-400 hover:underline disabled:opacity-50">
              Marcar pago
            </button>
          )}
          <button type="button" onClick={() => setEditando(true)} className="font-medium text-primary hover:underline">
            Editar
          </button>
          <button type="button" onClick={excluir} disabled={carregando} className="font-medium text-red-400 hover:underline disabled:opacity-50">
            Excluir
          </button>
        </div>
      </td>

      {editando && (
        <Modal open={editando} onClose={() => setEditando(false)} title="Editar despesa">
          <DespesaForm
            action={editarAction}
            defaultValues={despesa}
            onSaved={() => {
              setEditando(false);
              router.refresh();
            }}
          />
        </Modal>
      )}
    </tr>
  );
}
