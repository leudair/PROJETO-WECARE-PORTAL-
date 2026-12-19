import Link from "next/link";
import type { MinhasVendas } from "@/lib/supabase/database.types";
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

function dataCurta(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

// "5547999990000" -> "+55 47 99999-0000"; numero de fora do Brasil fica so com o "+".
function telefoneBonito(d: string) {
  if (!d) return "Sem telefone";
  if (d.startsWith("55") && (d.length === 12 || d.length === 13)) {
    const resto = d.slice(4);
    return `+55 ${d.slice(2, 4)} ${resto.slice(0, resto.length - 4)}-${resto.slice(-4)}`;
  }
  return `+${d}`;
}

// Numero brasileiro salvo sem o 55 (ex.: 47999990000) ganha o 55 para o wa.me abrir certo.
function linkWhatsApp(d: string) {
  if (!d) return null;
  const n = d.length === 10 || (d.length === 11 && !d.startsWith("1")) ? `55${d}` : d;
  return `https://wa.me/${n}`;
}

const ORIGEM: Record<string, string> = { financeiro: "Financeiro", loja: "Loja", ia: "IA WeCare" };

export const PERIODOS_VENDAS = [
  { dias: 7, label: "7 dias" },
  { dias: 15, label: "15 dias" },
  { dias: 30, label: "30 dias" },
] as const;

// Lista "Minhas vendas": filtro 7/15/30 dias, dados do cliente, telefone que abre
// o WhatsApp e UM botao de Telegram que manda o card para todos os clientes do filtro.
export function MinhasVendasLista({
  dados,
  dias,
  profileId,
  hrefPeriodo,
}: {
  dados: MinhasVendas;
  dias: number;
  profileId: string;
  hrefPeriodo: (dias: number) => string;
}) {
  const total = dados.lista.reduce((s, v) => s + Number(v.valor ?? 0), 0);

  return (
    <div className="card-glass space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="barra-vidro">
          {PERIODOS_VENDAS.map((p) => (
            <Link key={p.dias} href={hrefPeriodo(p.dias)} scroll={false} className={p.dias === dias ? "ativo" : ""}>
              {p.label}
            </Link>
          ))}
        </nav>
        <EnviarTelegramBotao profileId={profileId} dias={dias} grupo="vendas" rotulo={`Chamar os ${dados.clientes} no Telegram`} />
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">Vendas</p>
          <p className="text-xl font-bold tabular-nums text-foreground">{dados.lista.length}</p>
        </div>
        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">Total</p>
          <p className="text-xl font-bold tabular-nums text-green-400">{moeda(total)}</p>
        </div>
        <div className="rounded-xl border border-border p-3">
          <p className="text-xs text-muted">Clientes</p>
          <p className="text-xl font-bold tabular-nums text-foreground">{dados.clientes}</p>
        </div>
      </div>

      <p className="text-xs text-muted">
        De {dataCurta(dados.de)} a {dataCurta(dados.ate)}. Toque no telefone para abrir o WhatsApp do cliente.
      </p>

      {dados.lista.length === 0 ? (
        <p className="text-sm text-muted">Nenhuma venda nesse período.</p>
      ) : (
        <ul className="divide-y divide-border text-sm">
          {dados.lista.map((v, i) => {
            const wa = linkWhatsApp(v.telefone);
            return (
              <li key={`${v.quando}-${i}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">{v.nome || "Cliente sem nome"}</p>
                  {wa ? (
                    <a href={wa} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                      {telefoneBonito(v.telefone)}
                    </a>
                  ) : (
                    <span className="text-xs text-muted">Sem telefone</span>
                  )}
                  {v.descricao && <p className="truncate text-xs text-muted">{v.descricao}</p>}
                </div>
                <span className="text-xs text-muted">
                  {dataHora(v.quando)} · {ORIGEM[v.origem] ?? v.origem}
                </span>
                <span className="w-24 text-right font-semibold tabular-nums text-green-400">{moeda(v.valor)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
