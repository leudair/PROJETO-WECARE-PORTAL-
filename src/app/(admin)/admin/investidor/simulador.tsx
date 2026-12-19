"use client";

import { useState } from "react";
import type { InvestidorCenario } from "@/lib/supabase/database.types";

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function numeroDe(texto: string) {
  const n = Number(texto.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function anos(v: number) {
  return `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${v >= 1 && v < 2 ? "ano" : "anos"}`;
}

function Campo({
  rotulo,
  valor,
  onChange,
  sufixo,
  ajuda,
}: {
  rotulo: string;
  valor: string;
  onChange: (v: string) => void;
  sufixo?: string;
  ajuda?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted">{rotulo}</span>
      <div className="mt-1 flex items-center gap-2 rounded-xl border border-border bg-white/5 px-3 py-2">
        <input
          inputMode="decimal"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-lg font-bold tabular-nums text-foreground outline-none"
        />
        {sufixo && <span className="text-sm text-muted">{sufixo}</span>}
      </div>
      {ajuda && <span className="mt-1 block text-[11px] text-muted">{ajuda}</span>}
    </label>
  );
}

// Simulador do investidor. Usa SO os cenarios do plano consolidado e a formula do plano:
// payback (anos) = valor investido / (participacao x % do lucro distribuido x lucro anual).
// Tudo o que e projecao aparece marcado como estimativa; os campos podem ser editados.
export function SimuladorInvestidor({
  cenarios,
  valorPadrao,
  participacaoPadrao,
  distribuicaoPadrao,
  estabilizaMeses,
  metaPayback,
}: {
  cenarios: InvestidorCenario[];
  valorPadrao: number;
  participacaoPadrao: number;
  distribuicaoPadrao: number | null;
  estabilizaMeses: number;
  metaPayback: string;
}) {
  const [valor, setValor] = useState(valorPadrao.toLocaleString("pt-BR"));
  const [participacao, setParticipacao] = useState(String(participacaoPadrao));
  const [distribuicao, setDistribuicao] = useState(String(distribuicaoPadrao ?? 100));
  const [meta, setMeta] = useState((500000).toLocaleString("pt-BR"));

  const vValor = numeroDe(valor);
  const vPart = numeroDe(participacao) / 100;
  const vDist = numeroDe(distribuicao) / 100;
  const vMeta = numeroDe(meta);
  const valorDiferente = vValor !== valorPadrao;

  return (
    <div className="card-glass space-y-5 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-bold text-foreground">Simulador: quando o dinheiro volta</h2>
        <p className="mt-0.5 text-xs text-muted">
          Cenários e conta do plano de investimento. Payback = valor investido ÷ (participação × parte do lucro distribuída × lucro do ano).
          <span className="ml-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">estimativa</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Campo rotulo="Valor investido" valor={valor} onChange={setValor} sufixo="R$" />
        <Campo rotulo="Participação do investidor" valor={participacao} onChange={setParticipacao} sufixo="%" />
        <Campo
          rotulo="Lucro distribuído"
          valor={distribuicao}
          onChange={setDistribuicao}
          sufixo="%"
          ajuda={distribuicaoPadrao === null ? "A definir no acordo de sócios. Com 50%, o prazo dobra." : undefined}
        />
        <Campo rotulo="Meta de faturamento" valor={meta} onChange={setMeta} sufixo="R$/mês" />
      </div>

      {valorDiferente && (
        <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          Os cenários do plano foram calculados para {moeda(valorPadrao)}. Com outro valor, a conta do prazo muda, mas o faturamento e o lucro de cada cenário
          continuam os do plano.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cenarios.map((c) => {
          const parteAno = vPart * vDist * c.lucro_ano;
          const payback = parteAno > 0 ? vValor / parteAno : null;
          const atingeMeta = c.faturamento_mes !== null && vMeta > 0 ? c.faturamento_mes >= vMeta : null;
          const atual = c.id === "atual";
          return (
            <div key={c.id} className={`rounded-2xl border p-4 ${atual ? "border-border bg-white/[0.02]" : "border-border bg-white/5"}`}>
              <p className="text-sm font-bold text-foreground">{c.nome}</p>
              <p className="mt-0.5 text-[11px] text-muted">{c.nota}</p>

              <p className="mt-3 text-xs text-muted">Volta do dinheiro</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">{payback === null ? "—" : anos(payback)}</p>

              <dl className="mt-3 space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Faturamento/mês</dt>
                  <dd className="tabular-nums text-foreground">{c.faturamento_mes === null ? "—" : moeda(c.faturamento_mes)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Lucro/ano</dt>
                  <dd className="tabular-nums text-foreground">{moeda(c.lucro_ano)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Investidor recebe/ano</dt>
                  <dd className="tabular-nums text-green-400">{moeda(parteAno)}</dd>
                </div>
                {c.vendas_por_real !== null && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Vendas por R$ 1 de anúncio</dt>
                    <dd className="tabular-nums text-foreground">R$ {c.vendas_por_real.toLocaleString("pt-BR")}</dd>
                  </div>
                )}
              </dl>

              {atingeMeta !== null && (
                <p className={`mt-3 rounded-lg px-2 py-1 text-[11px] font-semibold ${atingeMeta ? "bg-green-500/15 text-green-400" : "bg-white/10 text-muted"}`}>
                  {atingeMeta
                    ? `Chega na meta de ${moeda(vMeta)}/mês em ~${estabilizaMeses} meses`
                    : `Não chega a ${moeda(vMeta)}/mês neste cenário`}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted">
        Meta do plano: {metaPayback}. O faturamento de cada cenário é o previsto para depois de ~{estabilizaMeses} meses de anúncio. São projeções, não garantia
        de resultado.
      </p>
    </div>
  );
}
