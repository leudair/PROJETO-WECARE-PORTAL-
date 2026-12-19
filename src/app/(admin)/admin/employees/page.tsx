import Link from "next/link";
import { listEmployees } from "@/lib/data/admin";
import { getCurrentProfile } from "@/lib/data/auth";
import { equipeResumo } from "@/lib/data/portal";
import { getEmployeeAiUrl, getEmployeeSiteUrl } from "@/lib/employee-site";
import type { EquipePessoa } from "@/lib/supabase/database.types";
import { BackButton } from "@/components/back-button";
import { NovoAcessoBotao } from "./novo-acesso";
import { AvisoBotao, MenuAcoes } from "./card-acoes";

const ROLE_LABEL: Record<string, string> = {
  employee: "Vendedora",
  manager: "Gerente",
  financeiro: "Financeiro",
};

type Aba = "ativas" | "vagas" | "gerente" | "financeiro";
const ABAS: { id: Aba; rotulo: string }[] = [
  { id: "ativas", rotulo: "Ativas" },
  { id: "vagas", rotulo: "Vagas" },
  { id: "gerente", rotulo: "Gerente" },
  { id: "financeiro", rotulo: "Financeiro" },
];

const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const digitos = (s: string) => (s ?? "").replace(/\D/g, "");

function iniciais(nome: string) {
  return nome
    .replace(/^W\d+\s*-\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

// "hoje", "ontem", "há 5 dias", "há 3 meses"
function haQuanto(iso: string | null): string {
  if (!iso) return "nunca";
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  if (dias < 60) return `há ${dias} dias`;
  return `há ${Math.floor(dias / 30)} meses`;
}

function Variacao({ atual, anterior }: { atual: number; anterior: number }) {
  if (!anterior) return null;
  const pct = Math.round(((atual - anterior) / anterior) * 100);
  const sobe = pct >= 0;
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
        sobe ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
      }`}
    >
      {sobe ? "▲" : "▼"} {Math.abs(pct)}%
    </span>
  );
}

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{ aba?: string }>;
}) {
  const [{ aba: abaParam }, employees, profile, resumo] = await Promise.all([
    searchParams,
    listEmployees(),
    getCurrentProfile(),
    equipeResumo(),
  ]);
  const isAdmin = profile?.role === "admin";

  // A conta de vendas do proprio CEO aparece como "CEO", nao como vendedora.
  const primeiroNomeCeo = isAdmin ? profile.full_name.trim().split(/\s+/)[0]?.toLowerCase() : null;
  const ehCeo = (nome: string) =>
    !!primeiroNomeCeo && nome.trim().split(/\s+/)[0]?.toLowerCase() === primeiroNomeCeo;
  const ehVaga = (nome: string) => /\bvago\b/i.test(nome);

  const abaDe = (e: { role: string; full_name: string }): Aba =>
    e.role === "manager"
      ? "gerente"
      : e.role === "financeiro"
        ? "financeiro"
        : ehVaga(e.full_name)
          ? "vagas"
          : "ativas";

  const aba: Aba = ABAS.some((a) => a.id === abaParam) ? (abaParam as Aba) : "ativas";
  const contagem = Object.fromEntries(ABAS.map((a) => [a.id, employees.filter((e) => abaDe(e) === a.id).length]));

  // DDD mais comum da equipe: numero fora do padrao (+55 DDD 9xxxx-xxxx) ou com DDD diferente pede conferencia.
  const ddds = employees.map((e) => digitos(e.whatsapp_number)).filter((d) => d.length === 13).map((d) => d.slice(2, 4));
  const dddPadrao = Object.entries(
    ddds.reduce<Record<string, number>>((acc, d) => ((acc[d] = (acc[d] ?? 0) + 1), acc), {})
  ).sort((a, b) => b[1] - a[1])[0]?.[0];
  const conferirNumero = (numero: string) => {
    const d = digitos(numero);
    if (d.length !== 13 || !d.startsWith("55")) return "número sem DDD ou incompleto";
    if (dddPadrao && d.slice(2, 4) !== dddPadrao) return `DDD ${d.slice(2, 4)} diferente da equipe`;
    return null;
  };

  const lista = employees
    .filter((e) => abaDe(e) === aba)
    .sort((a, b) => {
      if (ehCeo(a.full_name) !== ehCeo(b.full_name)) return ehCeo(a.full_name) ? -1 : 1;
      const va = resumo?.pessoas[a.id]?.vendas ?? -1;
      const vb = resumo?.pessoas[b.id]?.vendas ?? -1;
      return vb - va;
    });

  return (
    <div className="space-y-6">
      <BackButton />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Equipe</h1>
          <p className="text-sm text-muted">
            Vendas do mês até hoje, comparadas com as mesmas datas do mês anterior.
          </p>
        </div>
        <NovoAcessoBotao canCreateManager={isAdmin} />
      </div>

      <nav className="flex flex-wrap gap-2">
        {ABAS.map((a) => (
          <Link
            key={a.id}
            href={a.id === "ativas" ? "/admin/employees" : `/admin/employees?aba=${a.id}`}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              aba === a.id
                ? "border-primary bg-primary/15 text-foreground"
                : "border-border text-muted hover:text-foreground"
            }`}
          >
            {a.rotulo} <span className="ml-1 text-xs text-muted">{contagem[a.id]}</span>
          </Link>
        ))}
      </nav>

      {lista.length === 0 ? (
        <div className="card-glass p-8 text-center text-sm text-muted">Ninguém nesta aba.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((e) => {
            const m: EquipePessoa | undefined = resumo?.pessoas[e.id];
            const ceo = ehCeo(e.full_name);
            const vendedora = e.role === "employee";
            const siteUrl = vendedora ? getEmployeeSiteUrl(e.full_name) : null;
            const aiUrl = vendedora ? getEmployeeAiUrl(e.full_name) : null;
            const aviso = conferirNumero(e.whatsapp_number);
            const temVendas = m?.vendas !== null && m?.vendas !== undefined;
            const pctIa = temVendas && m!.vendas! > 0 && m!.custo_ia !== null ? (m!.custo_ia! / m!.vendas!) * 100 : null;
            const botao =
              "rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary";

            return (
              <div key={e.id} className="card-glass flex flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  {e.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.avatar_url} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="icon-orb h-12 w-12 shrink-0 text-sm font-bold text-white">
                      {iniciais(e.full_name)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    {vendedora && !ceo ? (
                      <Link
                        href={`/admin/equipe/${e.id}`}
                        className="block truncate font-bold text-foreground hover:text-primary"
                      >
                        {e.full_name}
                      </Link>
                    ) : (
                      <p className="truncate font-bold text-foreground">{e.full_name}</p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          ceo ? "bg-amber-500/15 text-amber-400" : "bg-surface-2 text-muted"
                        }`}
                      >
                        {ceo ? "CEO" : ROLE_LABEL[e.role] ?? e.role}
                      </span>
                      <span className="text-muted">{e.whatsapp_number}</span>
                    </div>
                    {aviso && (
                      <span
                        title={aviso}
                        className="mt-1.5 inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-400"
                      >
                        ⚠ verificar número ({aviso})
                      </span>
                    )}
                  </div>
                  <MenuAcoes
                    pessoa={{
                      id: e.id,
                      fullName: e.full_name,
                      email: e.email,
                      whatsappNumber: e.whatsapp_number,
                      role: e.role,
                      monthlyGoal: e.monthly_goal,
                    }}
                    podeExportar={vendedora}
                    canSetElevatedRole={isAdmin}
                  />
                </div>

                {temVendas ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-surface-2/60 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Vendas do mês</p>
                      <p className="mt-1 text-lg font-bold text-foreground">{brl(m!.vendas!)}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        <span>{m!.qtd} vendas</span>
                        <Variacao atual={m!.vendas!} anterior={m!.vendas_ant ?? 0} />
                      </div>
                    </div>
                    <div className="rounded-lg bg-surface-2/60 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Custo de IA</p>
                      <p className="mt-1 text-lg font-bold text-foreground">
                        {m!.custo_ia !== null ? brl(m!.custo_ia) : "—"}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {pctIa !== null ? `${pctIa.toFixed(1).replace(".", ",")}% das vendas` : "sem IA ligada"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-lg bg-surface-2/60 p-3 text-xs text-muted">
                    {ceo
                      ? "Conta de vendas do CEO: as vendas da empresa aparecem na Visão geral."
                      : "Este acesso não tem vendas ligadas a ele."}
                  </p>
                )}

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  {temVendas && <span>Última venda: {haQuanto(m!.ultima_venda)}</span>}
                  <span>Último acesso ao portal: {haQuanto(m?.ultimo_acesso ?? null)}</span>
                </div>

                <div className="mt-auto flex flex-wrap gap-2">
                  {vendedora && !ceo && (
                    <Link href={`/admin/equipe/${e.id}/ver-como`} className={botao}>
                      Ver como ela
                    </Link>
                  )}
                  {siteUrl && (
                    <a href={siteUrl} target="_blank" rel="noopener noreferrer" className={botao}>
                      Site
                    </a>
                  )}
                  {aiUrl && (
                    <a href={aiUrl} target="_blank" rel="noopener noreferrer" className={botao}>
                      IA
                    </a>
                  )}
                  <AvisoBotao
                    pessoa={{
                      id: e.id,
                      fullName: e.full_name,
                      email: e.email,
                      whatsappNumber: e.whatsapp_number,
                      role: e.role,
                      monthlyGoal: e.monthly_goal,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
