"use client";

import { useEffect, useState } from "react";

// Botao flutuante do agente com os 3 robos (TopSeguidor, Likeaura, Meus Dados).
// Por enquanto so a vitrine: o agente de verdade (microfone + pedidos com botao Confirmar)
// entra quando a chave da IA for ligada. Ate la cada robo mostra "em breve".
const ROBOS = [
  {
    id: "topseguidor",
    nome: "TopSeguidor",
    img: "/agentes/topseguidor.webp",
    faz: "Cancela pedidos errados, pede reposição e mostra o saldo e o gasto do dia na plataforma.",
  },
  {
    id: "likeaura",
    nome: "Likeaura",
    img: "/agentes/likeaura.webp",
    faz: "Faz pedidos no seu painel Likeaura, busca serviços e acompanha o status.",
  },
  {
    id: "meus-dados",
    nome: "Meus Dados",
    img: "/agentes/meus-dados.webp",
    faz: "Responde sobre as suas vendas, clientes, documentos e números do dia.",
  },
] as const;

export function AgenteFlutuante() {
  const [aberto, setAberto] = useState(false);
  const [escolhido, setEscolhido] = useState<(typeof ROBOS)[number] | null>(null);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setAberto((v) => !v);
          setEscolhido(null);
        }}
        aria-label="Abrir agente"
        className="robo-pulso fixed bottom-5 right-5 z-40 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-b from-[#2a1015] to-[#120709]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/agentes/meus-dados.webp" alt="" className="mt-6 h-20 w-20 object-contain object-top" />
      </button>

      {aberto && (
        <div className="fixed bottom-24 right-5 z-40 w-[min(92vw,560px)] rounded-3xl border border-white/10 bg-[#120c0e]/95 p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-base font-bold text-foreground">Seus agentes</p>
              <p className="text-xs text-muted">Escolha com quem falar. Pedidos sempre pedem a sua confirmação antes.</p>
            </div>
            <button type="button" onClick={() => setAberto(false)} className="rounded-full px-2 text-lg text-muted hover:text-foreground" aria-label="Fechar">
              ×
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {ROBOS.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setEscolhido(r)}
                className={`group flex flex-col items-center rounded-2xl p-2 transition ${escolhido?.id === r.id ? "bg-white/10" : "hover:bg-white/5"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.img}
                  alt={r.nome}
                  className="robo-flutua h-32 w-full object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.6)]"
                  style={{ animationDelay: `${i * 0.4}s` }}
                />
                <span className="nome-3d mt-2 text-sm sm:text-base">{r.nome}</span>
              </button>
            ))}
          </div>

          {escolhido && (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-foreground">{escolhido.nome}</p>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">em breve</span>
              </div>
              <p className="mt-1 text-xs text-muted">{escolhido.faz}</p>
              <div className="mt-3 flex items-center gap-2">
                <input
                  disabled
                  placeholder="Em breve você fala ou escreve aqui…"
                  className="w-full rounded-xl border border-border bg-black/30 px-3 py-2 text-sm text-muted placeholder:text-muted"
                />
                <button
                  type="button"
                  disabled
                  title="Microfone: em breve"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-muted"
                >
                  🎙
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
