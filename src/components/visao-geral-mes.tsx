import type { ReactNode } from "react";
import type { VisaoGeral } from "@/lib/supabase/database.types";
import { AiIcon, FinanceIcon, InvoiceIcon, ReceiptIcon } from "@/components/icons";

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataCurta(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

function variacao(atual: number, anterior: number): number | null {
  if (!anterior) return null;
  return Math.round(((atual - anterior) / anterior) * 1000) / 10;
}

// menorMelhor: para custo, subir e ruim (vermelho).
function Selo({ pct, menorMelhor = false }: { pct: number | null; menorMelhor?: boolean }) {
  if (pct === null) return <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-muted">sem base</span>;
  const bom = menorMelhor ? pct < 0 : pct > 0;
  const ruim = menorMelhor ? pct > 0 : pct < 0;
  const cor = bom ? "bg-green-500/15 text-green-400" : ruim ? "bg-red-500/15 text-red-400" : "bg-white/10 text-muted";
  const seta = pct > 0 ? "▲" : pct < 0 ? "▼" : "=";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${cor}`}>
      {seta} {pct > 0 ? "+" : ""}
      {pct.toLocaleString("pt-BR")}%
    </span>
  );
}

function Quadro({
  titulo,
  valor,
  antes,
  pct,
  icone,
  menorMelhor,
  ouro,
}: {
  titulo: string;
  valor: string;
  antes: string;
  pct: number | null;
  icone: ReactNode;
  menorMelhor?: boolean;
  ouro?: boolean;
}) {
  return (
    <div className="card-glass p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{titulo}</p>
        <span className={`icon-orb ${ouro ? "icon-orb-gold" : ""} h-9 w-9 shrink-0 text-white`}>{icone}</span>
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{valor}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Selo pct={pct} menorMelhor={menorMelhor} />
        <span className="text-xs text-muted">antes: {antes}</span>
      </div>
    </div>
  );
}

// Mes atual ate hoje x as MESMAS datas do mes anterior (ex.: 01-19/12 x 01-19/11),
// para nao comparar mes pela metade com mes inteiro.
export function VisaoGeralMes({ dados }: { dados: VisaoGeral }) {
  const { atual, anterior } = dados.mes;
  const mesNome = MESES[Number(atual.de.slice(5, 7)) - 1];
  const pctIa = atual.faturamento > 0 ? Math.round((atual.custo_ia / atual.faturamento) * 1000) / 10 : null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">Mês de {mesNome}, até hoje</h2>
          <p className="text-xs text-muted">
            {dataCurta(atual.de)} a {dataCurta(atual.ate)} comparado com {dataCurta(anterior.de)} a {dataCurta(anterior.ate)} · vendas
            confirmadas pelo Financeiro, em tempo real
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Quadro
          titulo="Faturamento"
          valor={moeda(atual.faturamento)}
          antes={moeda(anterior.faturamento)}
          pct={variacao(atual.faturamento, anterior.faturamento)}
          icone={<FinanceIcon className="h-4 w-4" />}
          ouro
        />
        <Quadro
          titulo="Vendas"
          valor={atual.vendas_qtd.toLocaleString("pt-BR")}
          antes={anterior.vendas_qtd.toLocaleString("pt-BR")}
          pct={variacao(atual.vendas_qtd, anterior.vendas_qtd)}
          icone={<ReceiptIcon className="h-4 w-4" />}
        />
        <Quadro
          titulo="Ticket médio"
          valor={moeda(atual.ticket)}
          antes={moeda(anterior.ticket)}
          pct={variacao(atual.ticket, anterior.ticket)}
          icone={<InvoiceIcon className="h-4 w-4" />}
        />
        <Quadro
          titulo={`Custo de IA${pctIa !== null ? ` · ${pctIa.toLocaleString("pt-BR")}% do fat.` : ""}`}
          valor={moeda(atual.custo_ia)}
          antes={moeda(anterior.custo_ia)}
          pct={variacao(atual.custo_ia, anterior.custo_ia)}
          icone={<AiIcon className="h-4 w-4" />}
          menorMelhor
        />
      </div>
    </section>
  );
}
