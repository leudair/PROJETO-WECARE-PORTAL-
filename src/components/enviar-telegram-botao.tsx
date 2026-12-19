"use client";

import { useState, useTransition } from "react";
import { enviarCardsAction, previaCardsAction } from "@/lib/actions/cards-telegram";
import { TelegramIcon } from "@/components/icons";

type Grupo = "vendas" | "nao_pagos";

// Um botao so para o filtro inteiro: primeiro conta quantos clientes vao receber
// card (e quantos foram pulados por ja terem recebido nos ultimos 7 dias), mostra
// a confirmacao e so entao agenda os cards no bot do Telegram dela.
export function EnviarTelegramBotao({
  profileId,
  dias,
  grupo,
  rotulo = "Enviar no Telegram",
}: {
  profileId: string;
  dias: number;
  grupo: Grupo;
  rotulo?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [previa, setPrevia] = useState<{ clientes: number; enviar: number; pulados: number; noTelegram: boolean } | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  const periodo = dias === 1 ? "de hoje" : `dos últimos ${dias} dias`;
  const quem = grupo === "vendas" ? `clientes que compraram ${periodo}` : `clientes que pediram link ${periodo} e não pagaram`;

  function abrir() {
    setAberto(true);
    setPrevia(null);
    setResultado(null);
    setErro(null);
    iniciar(async () => {
      const r = await previaCardsAction({ profileId, dias, grupo });
      if (!r.ok) return setErro(r.erro);
      setPrevia({
        clientes: r.dados.clientes,
        enviar: r.dados.enviar ?? 0,
        pulados: r.dados.pulados,
        noTelegram: r.dados.no_telegram !== false,
      });
    });
  }

  function enviar() {
    iniciar(async () => {
      const r = await enviarCardsAction({ profileId, dias, grupo });
      if (!r.ok) return setErro(r.erro);
      const n = r.dados.enviados ?? 0;
      setResultado(
        n === 0
          ? "Nenhum card novo: todos já tinham recebido nos últimos 7 dias."
          : `${n} ${n === 1 ? "card enviado" : "cards enviados"} para o Telegram. Eles chegam aos poucos, cerca de 1 por segundo.`,
      );
    });
  }

  return (
    <>
      <button type="button" onClick={abrir} className="btn-vidro inline-flex items-center gap-2">
        <TelegramIcon className="h-4 w-4" />
        {rotulo}
      </button>

      {aberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enviar cards no Telegram"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && !pendente && setAberto(false)}
        >
          <div className="card-glass w-full max-w-md space-y-4 p-6">
            <h3 className="text-lg font-bold text-foreground">Enviar no Telegram</h3>

            {erro ? (
              <p className="text-sm text-red-400">{erro}</p>
            ) : resultado ? (
              <p className="text-sm text-green-400">{resultado}</p>
            ) : !previa ? (
              <p className="text-sm text-muted">Contando os clientes…</p>
            ) : previa.clientes === 0 ? (
              <p className="text-sm text-muted">Nenhum cliente com telefone nesse filtro ({quem}).</p>
            ) : !previa.noTelegram ? (
              <p className="text-sm text-red-400">O Telegram (bot de avisos) ainda não está ligado para esta vendedora.</p>
            ) : (
              <div className="space-y-2 text-sm text-foreground">
                <p>
                  Enviar <b className="text-primary">{previa.enviar}</b> {previa.enviar === 1 ? "card" : "cards"} para o bot do Telegram, um para
                  cada {grupo === "vendas" ? "cliente" : "cliente"} ({quem})?
                </p>
                {previa.pulados > 0 && (
                  <p className="text-xs text-muted">
                    {previa.pulados} {previa.pulados === 1 ? "cliente foi pulado porque já recebeu" : "clientes foram pulados porque já receberam"}{" "}
                    card nos últimos 7 dias.
                  </p>
                )}
                <p className="text-xs text-muted">Cada card traz o nome, o telefone e a mensagem “Oi, [nome], tudo bem com você?”.</p>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className="btn-vidro" onClick={() => setAberto(false)} disabled={pendente}>
                {resultado || erro ? "Fechar" : "Cancelar"}
              </button>
              {!resultado && !erro && previa && previa.enviar > 0 && previa.noTelegram && (
                <button type="button" className="btn-vidro btn-vidro-ativo" onClick={enviar} disabled={pendente}>
                  {pendente ? "Enviando…" : `Confirmar e enviar ${previa.enviar}`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
