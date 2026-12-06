import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { getFuncionarioComDocumentos } from "@/lib/data/funcionarios";
import { EditarFuncionarioButton } from "./editar-funcionario-button";
import { UploadDocumentoForm } from "./upload-documento-form";
import { DocumentoRow } from "./documento-row";

function formatData(data: string | null) {
  if (!data) return "—";
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

const ROTULO_TIPO: Record<string, string> = {
  atestado: "Atestado",
  contrato: "Contrato",
  documento: "Documento",
  outro: "Outro",
};

export default async function FuncionarioDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dados = await getFuncionarioComDocumentos(id);
  if (!dados) notFound();
  const { funcionario, documentos } = dados;

  return (
    <div className="space-y-8">
      <PageHeader
        title={funcionario.nome}
        description={`${funcionario.cargo ?? "—"} · entrou ${formatData(funcionario.data_entrada)}${
          funcionario.data_saida ? ` · saiu ${formatData(funcionario.data_saida)}` : ""
        }`}
        action={<EditarFuncionarioButton funcionario={funcionario} />}
      />

      {funcionario.observacao && (
        <div className="card-glass p-4 text-sm text-muted">{funcionario.observacao}</div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="mb-3 text-base font-bold text-foreground">Documentos e atestados ({documentos.length})</h2>
          <div className="card-glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="bg-surface-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Arquivo</th>
                    <th className="px-5 py-3">Período</th>
                    <th className="px-5 py-3">Enviado em</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {documentos.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-muted">
                        Nenhum documento enviado ainda.
                      </td>
                    </tr>
                  )}
                  {documentos.map((doc) => (
                    <tr key={doc.id} className="border-t border-border">
                      <td className="px-5 py-3 text-foreground">{ROTULO_TIPO[doc.tipo] ?? doc.tipo}</td>
                      <td className="max-w-[220px] truncate px-5 py-3 text-muted" title={doc.nome_arquivo}>
                        {doc.nome_arquivo}
                      </td>
                      <td className="px-5 py-3 text-muted">
                        {doc.data_inicio ? `${formatData(doc.data_inicio)} a ${formatData(doc.data_fim)}` : "—"}
                      </td>
                      <td className="px-5 py-3 text-muted">{formatData(doc.created_at.slice(0, 10))}</td>
                      <td className="px-5 py-3 text-right">
                        <DocumentoRow funcionarioId={funcionario.id} documentoId={doc.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-base font-bold text-foreground">Enviar documento</h2>
          <div className="card-glass p-5">
            <UploadDocumentoForm funcionarioId={funcionario.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
