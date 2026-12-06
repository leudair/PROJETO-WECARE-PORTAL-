import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { listFuncionariosHistorico } from "@/lib/data/funcionarios";
import { NovoFuncionarioButton } from "./novo-funcionario-button";

function formatData(data: string | null) {
  if (!data) return "—";
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

// Historico de quem ja trabalhou na empresa, pro financeiro gerenciar
// documentos e atestados. Ativos primeiro (sem data de saida), depois quem
// ja saiu, por ordem alfabetica dentro de cada grupo (ver a query).
export default async function FuncionariosPage() {
  const funcionarios = await listFuncionariosHistorico();
  const ativos = funcionarios.filter((f) => !f.data_saida);
  const inativos = funcionarios.filter((f) => f.data_saida);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Funcionários"
        description="Documentos, atestados e histórico de quem já trabalhou na empresa."
        action={
          <>
            <Link
              href="/financeiro/funcionarios/documentos"
              className="rounded-lg border border-white/10 bg-gradient-to-b from-surface-2 to-surface px-4 py-2.5 text-sm font-semibold text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition hover:from-surface hover:to-surface-2"
            >
              📁 Documentos completos
            </Link>
            <NovoFuncionarioButton />
          </>
        }
      />

      <div>
        <h2 className="mb-3 text-base font-bold text-foreground">Ativos ({ativos.length})</h2>
        <div className="space-y-2.5">
          {ativos.length === 0 && (
            <div className="card-glass p-6 text-center text-sm text-muted">Nenhum funcionário ativo cadastrado.</div>
          )}
          {ativos.map((f) => (
            <Link
              key={f.id}
              href={`/financeiro/funcionarios/${f.id}`}
              className="card-glass flex items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <span className="icon-orb h-10 w-10 shrink-0 text-sm font-bold text-white">
                  {f.nome
                    .replace(/^W\d+\s*-\s*/i, "")
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase())
                    .join("")}
                </span>
                <div>
                  <p className="font-semibold text-foreground">{f.nome}</p>
                  <p className="text-xs text-muted">
                    {f.cargo ?? "—"} · entrou {formatData(f.data_entrada)} · {f.totalDocumentos} documento
                    {f.totalDocumentos === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              <span className="text-muted">→</span>
            </Link>
          ))}
        </div>
      </div>

      {inativos.length > 0 && (
        <div>
          <h2 className="mb-3 text-base font-bold text-foreground">Já não trabalham mais aqui ({inativos.length})</h2>
          <div className="space-y-2.5">
            {inativos.map((f) => (
              <Link
                key={f.id}
                href={`/financeiro/funcionarios/${f.id}`}
                className="card-glass flex items-center justify-between gap-3 p-4 opacity-70 transition hover:opacity-100"
              >
                <div>
                  <p className="font-semibold text-foreground">{f.nome}</p>
                  <p className="text-xs text-muted">
                    {f.cargo ?? "—"} · {formatData(f.data_entrada)} a {formatData(f.data_saida)} · {f.totalDocumentos} documento
                    {f.totalDocumentos === 1 ? "" : "s"}
                  </p>
                </div>
                <span className="text-muted">→</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
