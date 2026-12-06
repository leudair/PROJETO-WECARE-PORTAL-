import type { DisparoCampanha } from "@/lib/supabase/database.types";
import { StatCard } from "@/components/stat-card";

const n = (valor: number) => valor.toLocaleString("pt-BR");

function ultimoEnvio(iso: string | null): string {
  if (!iso) return "nenhum envio ainda";
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Disparo de campanha no Telegram: quantos cards a vendedora recebeu, se ela abriu e
// chamou, e quantos contatos da agenda ainda nao foram enviados (por pais).
export function DisparoCampanhaQuadro({ codigo, dados }: { codigo: string; dados: DisparoCampanha }) {
  const taxaChamou = dados.enviados > 0 ? Math.round((dados.chamados / dados.enviados) * 100) : 0;
  const paises = [
    { rotulo: "Brasil", ...dados.brasil },
    { rotulo: "Estados Unidos e Canadá", ...dados.eua },
    { rotulo: "Outros países", ...dados.outros },
  ];

  return (
    <div className="card-glass space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-foreground">Disparo no Telegram ({codigo})</h2>
        <span className="text-xs text-muted">Último envio: {ultimoEnvio(dados.ultimo_envio)}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Cards enviados"
          value={n(dados.enviados)}
          subLabel={`Hoje ${n(dados.enviados_hoje)} · Na fila ${n(dados.na_fila)}`}
        />
        <StatCard label="Abriram o WhatsApp" value={n(dados.abertos)} subLabel="Tocou em Abrir WhatsApp" />
        <StatCard
          label="Já chamou"
          value={n(dados.chamados)}
          subLabel={`${taxaChamou}% dos enviados · Hoje ${n(dados.chamados_hoje)}`}
          variant={dados.chamados > 0 ? "positive" : "neutral"}
        />
        <StatCard
          label="Falta chamar"
          value={n(dados.sem_acao)}
          subLabel={`Não conseguiu: ${n(dados.nao_conseguiu)}`}
          variant={dados.sem_acao > 0 ? "negative" : "neutral"}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] text-sm">
          <thead className="text-left text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>
              <th className="py-2 pr-4">Agenda do WhatsApp ({n(dados.agenda_total)})</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2">Já enviados</th>
              <th className="px-4 py-2">Faltam enviar</th>
            </tr>
          </thead>
          <tbody>
            {paises.map((p) => (
              <tr key={p.rotulo} className="border-t border-border">
                <td className="py-2 pr-4 font-medium text-foreground">{p.rotulo}</td>
                <td className="px-4 py-2 tabular-nums text-muted">{n(p.total)}</td>
                <td className="px-4 py-2 tabular-nums text-muted">{n(p.enviados)}</td>
                <td className={`px-4 py-2 font-semibold tabular-nums ${p.faltam > 0 ? "text-yellow-400" : "text-green-400"}`}>
                  {n(p.faltam)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
