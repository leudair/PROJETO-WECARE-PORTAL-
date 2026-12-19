"use client";

import Link from "next/link";
import { useState } from "react";
import type { PagamentoLinkItem, PagamentosLinks as Dados } from "@/lib/supabase/database.types";
import { EnviarTelegramBotao } from "@/components/enviar-telegram-botao";

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// "5547999990000" -> "+55 47 99999-0000". Numero de fora do Brasil fica so com o "+".
function telefone(bruto: string | null) {
  const d = String(bruto ?? "").replace(/\D/g, "");
  if (!d) return "Sem telefone";
  if (d.startsWith("55") && (d.length === 12 || d.length === 13)) {
    const resto = d.slice(4);
    return `+55 ${d.slice(2, 4)} ${resto.slice(0, resto.length - 4)}-${resto.slice(-4)}`;
  }
  return `+${d}`;
}

const FORMA: Record<string, string> = { pix: "Pix", link: "Cartão", chave: "Pix (chave)", corretora: "Corretora" };

type Aba = "aprovados" | "nao_aprovados";

export interface PeriodoLink {
  chave: string;
  label: string;
  href: string;
}

// Dois botoes: pagamentos aprovados e nao aprovados dos links que a vendedora
// pediu ao Financeiro. Tocar em um botao abre a lista daquele grupo.
export function PagamentosLinks({
  dados,
  periodos,
  periodoAtivo,
  titulo = "Meus links de pagamento",
  telegram,
}: {
  dados: Dados;
  titulo?: string;
  periodos?: PeriodoLink[];
  periodoAtivo?: string;
  // Com isso, a lista aberta ganha o botao que manda o card no Telegram para todos dela.
  telegram?: { profileId: string; dias: number };
}) {
  const [aba, setAba] = useState<Aba | null>(null);
  const lista: PagamentoLinkItem[] = aba === "aprovados" ? dados.aprovados : aba === "nao_aprovados" ? dados.nao_aprovados : [];
  const total = aba === "aprovados" ? dados.aprovados_qtd : dados.nao_aprovados_qtd;

  function botao(qual: Aba, titulo: string, qtd: number, valor: number, cor: string, um: string, varios: string, detalhe: string) {
    const ativo = aba === qual;
    return (
      <button
        type="button"
        onClick={() => setAba(ativo ? null : qual)}
        aria-expanded={ativo}
        className={`card-glass p-5 text-left transition hover:brightness-110 ${ativo ? "ring-2 ring-primary" : ""}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{titulo}</p>
        <p className={`mt-2 text-2xl font-bold tabular-nums ${qtd > 0 ? cor : "text-foreground"}`}>{moeda(valor)}</p>
        <p className="mt-1 text-xs text-muted">
          {qtd} {qtd === 1 ? um : varios} · {detalhe}
        </p>
        <p className="mt-2 text-xs font-medium text-primary">{ativo ? "Fechar lista" : "Ver lista"}</p>
      </button>
    );
  }

  return (
    <div className="card-glass space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-foreground">{titulo}</h2>
        {periodos && (
          <nav className="barra-vidro">
            {periodos.map((p) => (
              <Link key={p.chave} href={p.href} scroll={false} className={p.chave === periodoAtivo ? "ativo" : ""}>
                {p.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {botao("aprovados", "Pagamentos aprovados", dados.aprovados_qtd, dados.aprovados_valor, "text-green-400", "pagamento", "pagamentos", "clientes que pagaram o link")}
        {botao(
          "nao_aprovados",
          "Pagamentos não aprovados",
          dados.nao_aprovados_qtd,
          dados.nao_aprovados_valor,
          "text-red-400",
          "cliente",
          "clientes",
          "pediram o link e não pagaram",
        )}
      </div>

      {dados.aguardando_qtd > 0 && (
        <p className="text-xs text-muted">
          Ainda no prazo para pagar: {dados.aguardando_qtd} {dados.aguardando_qtd === 1 ? "link" : "links"}, {moeda(dados.aguardando_valor)}. Só
          entram em não aprovados se o prazo vencer.
        </p>
      )}

      {aba && telegram && lista.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted">
            {aba === "aprovados"
              ? "Chame quem pagou para saber como foi o serviço."
              : "Chame quem pediu o link e não pagou, para fechar a venda."}
          </p>
          <EnviarTelegramBotao
            profileId={telegram.profileId}
            dias={telegram.dias}
            grupo={aba === "aprovados" ? "vendas" : "nao_pagos"}
            rotulo="Enviar todos no Telegram"
          />
        </div>
      )}

      {aba &&
        (lista.length === 0 ? (
          <p className="text-sm text-muted">
            {aba === "aprovados" ? "Nenhum pagamento aprovado nesse período." : "Nenhum cliente com link sem pagar nesse período."}
          </p>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            <ul className="divide-y divide-border text-sm">
              {lista.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
                  <span className="w-full font-medium text-foreground sm:w-auto sm:flex-1">{telefone(item.cliente_telefone)}</span>
                  <span className="text-xs text-muted">
                    {aba === "aprovados" ? "Pagou" : "Pediu"} {dataHora(item.quando)}
                    {item.tipo && FORMA[item.tipo] ? ` · ${FORMA[item.tipo]}` : ""}
                  </span>
                  <span className={`text-sm font-semibold tabular-nums ${aba === "aprovados" ? "text-green-400" : "text-red-400"}`}>
                    {moeda(item.valor)}
                  </span>
                </li>
              ))}
            </ul>
            {total > lista.length && (
              <p className="pt-2 text-xs text-muted">
                Mostrando os {lista.length} mais recentes de {total}.
              </p>
            )}
          </div>
        ))}
    </div>
  );
}
