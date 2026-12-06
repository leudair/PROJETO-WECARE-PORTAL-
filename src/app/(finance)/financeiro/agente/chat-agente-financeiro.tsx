"use client";

import { useState, useTransition } from "react";
import { perguntarAgenteAction } from "./actions";

type Mensagem = { pergunta: string; resposta?: string; error?: string };

const SUGESTOES = [
  "Quanto faturamos no mês passado?",
  "Qual funcionária teve mais custo operacional esse mês?",
  "Quanto gastamos com anúncios nos últimos 3 meses?",
];

export function ChatAgenteFinanceiro() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [pergunta, setPergunta] = useState("");
  const [pending, startTransition] = useTransition();

  function enviar(texto: string) {
    const limpo = texto.trim();
    if (!limpo || pending) return;
    setPergunta("");
    startTransition(async () => {
      const formData = new FormData();
      formData.set("pergunta", limpo);
      const result = await perguntarAgenteAction(undefined, formData);
      setMensagens((prev) => [...prev, { pergunta: limpo, resposta: result?.resposta, error: result?.error }]);
    });
  }

  return (
    <div className="space-y-4">
      {mensagens.length === 0 && (
        <div className="card-glass p-5">
          <p className="mb-3 text-sm text-muted">Pergunte algo, ou tenta um exemplo:</p>
          <div className="flex flex-wrap gap-2">
            {SUGESTOES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => enviar(s)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-foreground hover:bg-surface-2"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {mensagens.length > 0 && (
        <div className="space-y-4">
          {mensagens.map((m, i) => (
            <div key={i} className="space-y-2">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-surface-2 px-4 py-2.5 text-sm text-foreground">
                {m.pergunta}
              </div>
              <div className="card-glass max-w-[85%] rounded-tl-sm p-4 text-sm">
                {m.error ? <span className="text-red-400">{m.error}</span> : <span className="text-foreground">{m.resposta}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {pending && <div className="card-glass max-w-[85%] p-4 text-sm text-muted">Pensando...</div>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          enviar(pergunta);
        }}
        className="flex items-center gap-2"
      >
        <input
          value={pergunta}
          onChange={(e) => setPergunta(e.target.value)}
          placeholder="Pergunte sobre o financeiro..."
          disabled={pending}
          className="w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={pending || !pergunta.trim()}
          className="btn-glossy shrink-0 rounded-lg px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
        >
          Perguntar
        </button>
      </form>
    </div>
  );
}
