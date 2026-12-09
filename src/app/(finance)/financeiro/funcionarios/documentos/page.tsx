import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { ROTULO_TIPO_DOCUMENTO, listFuncionariosHistorico, listTodosDocumentos, type DocumentoTipo } from "@/lib/data/funcionarios";
import { DocumentoRow } from "../[id]/documento-row";
import { EnviarDocumentoButton } from "./enviar-documento-button";

function formatData(data: string | null) {
  if (!data) return "—";
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

const TIPOS_FILTRO = Object.keys(ROTULO_TIPO_DOCUMENTO) as DocumentoTipo[];

// Visao completa: todos os documentos de todos os funcionarios numa lista so,
// pra buscar sem precisar entrar pessoa por pessoa. Mesma tabela de sempre
// (funcionarios_documentos), so que sem filtrar por funcionario_id.
export default async function DocumentosCompletoPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; busca?: string }>;
}) {
  const { tipo: tipoParam, busca } = await searchParams;
  const tipo = TIPOS_FILTRO.find((t) => t === tipoParam);
  const [linhas, funcionarios] = await Promise.all([listTodosDocumentos({ tipo, busca }), listFuncionariosHistorico()]);

  const query = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    if (tipo) params.set("tipo", tipo);
    if (busca) params.set("busca", busca);
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "") params.delete(k);
      else params.set(k, v);
    }
    const s = params.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documentos completos"
        description="Todos os documentos e atestados de todos os funcionários, num lugar só."
        action={<EnviarDocumentoButton funcionarios={funcionarios.map((f) => ({ id: f.id, nome: f.nome }))} />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="barra-vidro">
          <Link href={query({ tipo: undefined })} className={!tipo ? "ativo" : ""}>
            Todos
          </Link>
          {TIPOS_FILTRO.map((t) => (
            <Link key={t} href={query({ tipo: t })} className={tipo === t ? "ativo" : ""}>
              {ROTULO_TIPO_DOCUMENTO[t]}
            </Link>
          ))}
        </nav>

        <form className="flex items-center gap-2">
          {tipo && <input type="hidden" name="tipo" value={tipo} />}
          <input
            type="search"
            name="busca"
            defaultValue={busca ?? ""}
            placeholder="Buscar por funcionário ou arquivo"
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-foreground placeholder:text-muted"
          />
          <button type="submit" className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-surface-2">
            Buscar
          </button>
        </form>
      </div>

      <div className="card-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-surface-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Funcionário</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Arquivo</th>
                <th className="px-5 py-3">Período</th>
                <th className="px-5 py-3">Enviado em</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {linhas.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    Nenhum documento encontrado.
                  </td>
                </tr>
              )}
              {linhas.map(({ documento, funcionario }) => (
                <tr key={documento.id} className="border-t border-border hover:bg-surface-2/60">
                  <td className="px-5 py-3 font-medium text-foreground">
                    {funcionario ? (
                      <Link href={`/financeiro/funcionarios/${funcionario.id}`} className="hover:text-primary hover:underline">
                        {funcionario.nome}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {ROTULO_TIPO_DOCUMENTO[documento.tipo as DocumentoTipo] ?? documento.tipo}
                  </td>
                  <td className="max-w-[220px] truncate px-5 py-3 text-muted" title={documento.nome_arquivo}>
                    {documento.nome_arquivo}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {documento.data_inicio ? `${formatData(documento.data_inicio)} a ${formatData(documento.data_fim)}` : "—"}
                  </td>
                  <td className="px-5 py-3 text-muted">{formatData(documento.created_at.slice(0, 10))}</td>
                  <td className="px-5 py-3 text-right">
                    <DocumentoRow funcionarioId={documento.funcionario_id} documentoId={documento.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
