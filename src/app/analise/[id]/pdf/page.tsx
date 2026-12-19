import { notFound, redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data/auth";
import { getAnalise, getAnaliseAnterior } from "@/lib/data/analise-perfil";
import { Relatorio } from "@/components/analise-perfil/relatorio";
import { Imprimir } from "./imprimir";

// Versao para PDF da analise: pagina limpa, sem o menu do portal. So quem pode ver a analise (RLS).
export default async function AnalisePdfPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pacote?: string }>;
}) {
  const [{ id }, { pacote }, profile] = await Promise.all([params, searchParams, getCurrentProfile()]);
  if (!profile) redirect("/login");
  const a = await getAnalise(id);
  if (!a) notFound();
  const anterior = await getAnaliseAnterior(a.usuario, a.criado_em);
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-8">
      <style>{`
        @page { size: A4; margin: 10mm; }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #09090b; }
          .no-print, .ambient-glow { display: none !important; }
          section { break-inside: avoid; }
        }
      `}</style>
      <Imprimir />
      <Relatorio perfil={a.perfil} res={a.resultado} criadoEm={a.criado_em} comPacote={pacote !== "0"} anterior={anterior} />
    </main>
  );
}
