"use client";

import { useRef, useState, useTransition } from "react";
import { PrismAsk, type PrismAskHandle } from "@/components/prism-ask/PrismAsk";
import type { Submitted } from "@/components/prism-ask/lib/input";
import { perguntarAgenteAction } from "./actions";

type Mensagem = { pergunta: string; resposta?: string; error?: string };

const SUGESTOES = [
  "Quanto faturamos no mês passado?",
  "Qual funcionária teve mais custo operacional esse mês?",
  "Quanto gastamos com anúncios nos últimos 3 meses?",
];

export function ChatAgenteFinanceiro() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [, startTransition] = useTransition();
  const prismRef = useRef<PrismAskHandle>(null);

  function enviar(texto: string, arquivos: File[] = []) {
    const limpo = texto.trim();
    if (!limpo) return;
    // O agente só recebe texto; um arquivo anexado vira contexto escrito na pergunta.
    const comAnexos = arquivos.length ? `${limpo}\n\n(arquivos anexados: ${arquivos.map((f) => f.name).join(", ")})` : limpo;
    startTransition(async () => {
      const formData = new FormData();
      formData.set("pergunta", comAnexos);
      const result = await perguntarAgenteAction(undefined, formData);
      setMensagens((prev) => [...prev, { pergunta: limpo, resposta: result?.resposta, error: result?.error }]);
      prismRef.current?.done();
      if (result?.error) prismRef.current?.notice(result.error);
    });
  }

  function onSubmit(payload: Submitted) {
    enviar(payload.text, payload.files);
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

      <PrismAsk ref={prismRef} onSubmit={onSubmit} />
    </div>
  );
}
