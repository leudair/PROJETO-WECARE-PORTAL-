import { requireProfile } from "@/lib/data/auth";
import { minhasVendas } from "@/lib/data/portal";
import { PageHeader } from "@/components/page-header";
import { MinhasVendasLista, PERIODOS_VENDAS } from "@/components/minhas-vendas";

// Minhas vendas: tudo o que o Financeiro, a loja e a IA WeCare registraram no nome dela.
export default async function MinhasVendasPage({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const profile = await requireProfile();
  const { dias: diasParam } = await searchParams;
  const dias = PERIODOS_VENDAS.find((p) => String(p.dias) === diasParam)?.dias ?? 7;
  const dados = await minhasVendas(profile.id, dias);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Minhas vendas"
        description="As vendas registradas no seu nome. Mande o card no Telegram para chamar os clientes de novo e saber como foi o serviço."
      />
      {dados ? (
        <MinhasVendasLista dados={dados} dias={dias} profileId={profile.id} hrefPeriodo={(d) => `?dias=${d}`} />
      ) : (
        <p className="text-sm text-muted">Não foi possível carregar suas vendas agora.</p>
      )}
    </div>
  );
}
