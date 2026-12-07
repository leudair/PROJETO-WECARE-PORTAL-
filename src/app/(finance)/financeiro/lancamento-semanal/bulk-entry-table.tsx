"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { computeFinancials } from "@/lib/finance-calc";
import { confirmarSemanaAction, salvarRascunhoAction } from "./actions";

type LinhaInicial = {
  employeeId: string;
  employeeName: string;
  entry: {
    faturamento: number;
    recebido: number;
    custo_operacional: number;
    custo_anuncios: number;
    custo_ia: number;
    observacao: string | null;
    status: string;
  } | null;
};

type LinhaEstado = {
  faturamento: string;
  recebido: string;
  custoOperacional: string;
  custoAnuncios: string;
  custoIA: string;
  observacao: string;
  jaTinhaLancamento: boolean;
  statusSalvo: "rascunho" | "confirmado" | null;
};

const inputClass =
  "w-full rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-primary";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function parseNum(v: string) {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export function BulkEntryTable({ weekStartDate, weekEndDate, linhasIniciais }: { weekStartDate: string; weekEndDate: string; linhasIniciais: LinhaInicial[] }) {
  const router = useRouter();
  const [linhas, setLinhas] = useState<Record<string, LinhaEstado>>(() =>
    Object.fromEntries(
      linhasIniciais.map((l) => [
        l.employeeId,
        {
          faturamento: l.entry ? String(l.entry.faturamento) : "",
          recebido: l.entry ? String(l.entry.recebido) : "",
          custoOperacional: l.entry ? String(l.entry.custo_operacional) : "",
          custoAnuncios: l.entry ? String(l.entry.custo_anuncios) : "",
          custoIA: l.entry ? String(l.entry.custo_ia) : "",
          observacao: l.entry?.observacao ?? "",
          jaTinhaLancamento: Boolean(l.entry),
          statusSalvo: l.entry?.status === "confirmado" ? "confirmado" : l.entry ? "rascunho" : null,
        },
      ]),
    ),
  );
  const [salvando, setSalvando] = useState<"rascunho" | "confirmado" | null>(null);
  const [mensagem, setMensagem] = useState<{ tipo: "erro" | "sucesso"; texto: string } | null>(null);

  function atualizar(employeeId: string, campo: keyof LinhaEstado, valor: string) {
    setLinhas((prev) => ({ ...prev, [employeeId]: { ...prev[employeeId], [campo]: valor } }));
  }

  function breakdownDaLinha(estado: LinhaEstado) {
    return computeFinancials({
      faturamento: parseNum(estado.faturamento || "0"),
      custoOperacional: parseNum(estado.custoOperacional || "0"),
      custoAnuncios: parseNum(estado.custoAnuncios || "0"),
      custoIA: parseNum(estado.custoIA || "0"),
    });
  }

  const totalFaturamento = useMemo(() => Object.values(linhas).reduce((s, l) => s + parseNum(l.faturamento || "0"), 0), [linhas]);
  const totalRecebido = useMemo(() => Object.values(linhas).reduce((s, l) => s + parseNum(l.recebido || "0"), 0), [linhas]);
  const totalLucroLiquido = useMemo(() => Object.values(linhas).reduce((s, l) => s + breakdownDaLinha(l).lucroLiquido, 0), [linhas]);
  const pendentes = linhasIniciais.filter((l) => {
    const estado = linhas[l.employeeId];
    return !estado.jaTinhaLancamento && estado.faturamento.trim() === "" && estado.recebido.trim() === "";
  });

  async function salvar(status: "rascunho" | "confirmado") {
    setSalvando(status);
    setMensagem(null);

    const entries = linhasIniciais
      .filter((l) => {
        const estado = linhas[l.employeeId];
        return estado.jaTinhaLancamento || estado.faturamento.trim() !== "" || estado.recebido.trim() !== "";
      })
      .map((l) => {
        const estado = linhas[l.employeeId];
        return {
          employeeId: l.employeeId,
          faturamento: parseNum(estado.faturamento || "0"),
          recebido: parseNum(estado.recebido || "0"),
          custoOperacional: parseNum(estado.custoOperacional || "0"),
          custoAnuncios: parseNum(estado.custoAnuncios || "0"),
          custoIA: parseNum(estado.custoIA || "0"),
          observacao: estado.observacao || undefined,
        };
      });

    if (entries.length === 0) {
      setMensagem({ tipo: "erro", texto: "Preenche pelo menos uma funcionária antes de salvar." });
      setSalvando(null);
      return;
    }

    const action = status === "rascunho" ? salvarRascunhoAction : confirmarSemanaAction;
    const result = await action(weekStartDate, weekEndDate, entries);

    if (result?.error) {
      setMensagem({ tipo: "erro", texto: result.error });
    } else {
      setMensagem({ tipo: "sucesso", texto: result?.success ?? "Salvo." });
      setLinhas((prev) => {
        const next = { ...prev };
        for (const l of linhasIniciais) {
          if (entries.some((e) => e.employeeId === l.employeeId)) {
            next[l.employeeId] = { ...next[l.employeeId], jaTinhaLancamento: true, statusSalvo: status };
          }
        }
        return next;
      });
      router.refresh();
    }
    setSalvando(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="card-glass px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Total faturamento</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(totalFaturamento)}</p>
        </div>
        <div className="card-glass px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Total recebido</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(totalRecebido)}</p>
        </div>
        <div className="card-glass px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Total lucro líquido</p>
          <p className={`text-lg font-bold ${totalLucroLiquido >= 0 ? "text-green-400" : "text-red-400"}`}>{formatCurrency(totalLucroLiquido)}</p>
        </div>
        {pendentes.length > 0 && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-400">
            {pendentes.length} funcionária{pendentes.length === 1 ? "" : "s"} sem lançamento ainda
          </div>
        )}
      </div>

      <p className="text-xs text-muted">
        Só precisa digitar faturamento, custo de plataforma, custo em tokens e anúncios — imposto, comissão, variável e lucro líquido saem sozinhos do faturamento.
      </p>

      <div className="card-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead className="bg-surface-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Funcionária</th>
                <th className="px-4 py-3">Faturamento</th>
                <th className="px-4 py-3">Recebido</th>
                <th className="px-4 py-3">Custo de plataforma</th>
                <th className="px-4 py-3">Custo em tokens</th>
                <th className="px-4 py-3">Custo anúncios</th>
                <th className="px-4 py-3">Imposto (15%)</th>
                <th className="px-4 py-3">Comissão (2,5%)</th>
                <th className="px-4 py-3">Variável (4,5%)</th>
                <th className="px-4 py-3">Lucro líquido</th>
                <th className="px-4 py-3">Observação</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {linhasIniciais.map((l) => {
                const estado = linhas[l.employeeId];
                const pendente = !estado.jaTinhaLancamento && estado.faturamento.trim() === "" && estado.recebido.trim() === "";
                const breakdown = breakdownDaLinha(estado);
                return (
                  <tr key={l.employeeId} className={`border-t border-border ${pendente ? "bg-amber-500/5" : ""}`}>
                    <td className="px-4 py-2.5 font-medium text-foreground">{l.employeeName}</td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={estado.faturamento}
                        onChange={(e) => atualizar(l.employeeId, "faturamento", e.target.value)}
                        placeholder="0,00"
                        className={inputClass}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={estado.recebido}
                        onChange={(e) => atualizar(l.employeeId, "recebido", e.target.value)}
                        placeholder="0,00"
                        className={inputClass}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={estado.custoOperacional}
                        onChange={(e) => atualizar(l.employeeId, "custoOperacional", e.target.value)}
                        placeholder="0,00"
                        className={inputClass}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={estado.custoIA}
                        onChange={(e) => atualizar(l.employeeId, "custoIA", e.target.value)}
                        placeholder="0,00"
                        className={inputClass}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={estado.custoAnuncios}
                        onChange={(e) => atualizar(l.employeeId, "custoAnuncios", e.target.value)}
                        placeholder="0,00"
                        className={inputClass}
                      />
                    </td>
                    <td className="px-4 py-2.5 text-muted">{formatCurrency(breakdown.imposto)}</td>
                    <td className="px-4 py-2.5 text-muted">{formatCurrency(breakdown.comissao)}</td>
                    <td className="px-4 py-2.5 text-muted">{formatCurrency(breakdown.variavel)}</td>
                    <td className="px-4 py-2.5">
                      <span className={`font-semibold ${breakdown.lucroLiquido >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {formatCurrency(breakdown.lucroLiquido)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        value={estado.observacao}
                        onChange={(e) => atualizar(l.employeeId, "observacao", e.target.value)}
                        placeholder="Opcional"
                        className={inputClass}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      {pendente ? (
                        <span className="rounded-full bg-amber-500/15 px-2 py-1 text-xs font-semibold text-amber-400">Pendente</span>
                      ) : estado.statusSalvo === "confirmado" ? (
                        <span className="rounded-full bg-green-500/15 px-2 py-1 text-xs font-semibold text-green-400">Confirmado</span>
                      ) : (
                        <span className="rounded-full bg-surface-2 px-2 py-1 text-xs font-semibold text-muted">Rascunho</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {mensagem && (
        <p className={`text-sm ${mensagem.tipo === "erro" ? "text-red-400" : "text-green-400"}`}>{mensagem.texto}</p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => salvar("rascunho")}
          disabled={salvando !== null}
          className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-2 disabled:opacity-50"
        >
          {salvando === "rascunho" ? "Salvando..." : "Salvar rascunho"}
        </button>
        <button
          type="button"
          onClick={() => salvar("confirmado")}
          disabled={salvando !== null}
          className="btn-glossy rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
        >
          {salvando === "confirmado" ? "Confirmando..." : "Confirmar semana"}
        </button>
      </div>
      <p className="text-xs text-muted">Só a semana confirmada entra no resumo da empresa e na Visão Geral do CEO.</p>
    </div>
  );
}
