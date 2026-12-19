import Link from "next/link";
import { notFound } from "next/navigation";
import { getAnalise, getAnaliseAnterior, listarAnalises } from "@/lib/data/analise-perfil";
import { AnaliseForm } from "./form";
import { Relatorio } from "./relatorio";
import { BotoesEntrega } from "./botoes-entrega";
import { textoAnalise } from "./texto";

type Base = "/admin/analise" | "/dashboard/analise";

const dataHora = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export async function AnaliseInicio({ base, nomes }: { base: Base; nomes?: Record<string, string> }) {
  const lista = await listarAnalises();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Análise de perfil</h1>
        <p className="text-sm text-muted">
          Digite o @ do cliente. Buscamos os dados reais do Instagram e montamos uma análise profissional para mandar
          na venda.
        </p>
      </div>
      <AnaliseForm base={base} />
      <section>
        <h2 className="mb-3 text-sm font-bold text-foreground">Últimas análises</h2>
        {lista.length === 0 ? (
          <p className="card-glass p-6 text-center text-sm text-muted">Nenhuma análise feita ainda.</p>
        ) : (
          <div className="card-glass divide-y divide-border overflow-hidden">
            {lista.map((a) => (
              <Link key={a.id} href={`${base}/${a.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-surface-2/60">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">@{a.usuario}</p>
                  <p className="text-xs text-muted">
                    {dataHora(a.criado_em)} · {Math.round(a.perfil.seguidores ?? 0).toLocaleString("pt-BR")} seguidores
                    {nomes?.[a.criado_por] ? ` · por ${nomes[a.criado_por]}` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-sm font-extrabold text-foreground">{a.resultado.nota}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export async function AnaliseDetalhe({ base, id, comPacote }: { base: Base; id: string; comPacote: boolean }) {
  const a = await getAnalise(id);
  if (!a) notFound();
  const anterior = await getAnaliseAnterior(a.usuario, a.criado_em);
  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href={base} className="text-sm text-muted hover:text-foreground">← Análises</Link>
        <BotoesEntrega id={a.id} base={base} usuario={a.usuario} comPacote={comPacote} />
      </div>
      <pre id="texto-analise" hidden>{textoAnalise(a.perfil, a.resultado, comPacote)}</pre>
      <Relatorio perfil={a.perfil} res={a.resultado} criadoEm={a.criado_em} comPacote={comPacote} anterior={anterior} />
      <div className="no-print">
        <p className="mb-2 text-sm font-bold text-foreground">Reanalisar este perfil</p>
        <AnaliseForm base={base} inicial={a.usuario} />
      </div>
    </div>
  );
}
