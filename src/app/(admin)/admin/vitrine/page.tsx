import { PageHeader } from "@/components/page-header";
import { listModelos } from "@/lib/data/vitrine";
import { NovoModeloButton } from "./novo-modelo-button";
import { ModeloRow } from "./modelo-row";

export default async function AdminVitrinePage() {
  const modelos = await listModelos();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vitrine de Sites"
        description="Modelos do UberDesigner pra equipe de vendas mostrar e enviar pro cliente."
        action={<NovoModeloButton />}
      />

      <div className="card-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-surface-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Capa</th>
                <th className="px-5 py-3">Modelo</th>
                <th className="px-5 py-3">Nicho</th>
                <th className="px-5 py-3">Ativo</th>
                <th className="px-5 py-3">Destaque</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {modelos.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    Nenhum modelo cadastrado.
                  </td>
                </tr>
              )}
              {modelos.map((modelo) => (
                <ModeloRow key={modelo.id} modelo={modelo} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
