import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { minhasVendas } from "@/lib/data/portal";
import { MinhasVendasLista, PERIODOS_VENDAS } from "@/components/minhas-vendas";

// "Minhas vendas" da vendedora, vista pelo CEO/gerente. O botao do Telegram daqui
// manda os cards para o Telegram DELA (para cobrar que ela chame os clientes).
export default async function VendasDaVendedoraPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ dias?: string }>;
}) {
  const { id } = await params;
  const { dias: diasParam } = await searchParams;
  const dias = PERIODOS_VENDAS.find((p) => String(p.dias) === diasParam)?.dias ?? 7;

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("id, full_name").eq("id", id).maybeSingle();
  if (!profile) notFound();

  const dados = await minhasVendas(id, dias);

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/admin/equipe/${id}`} className="text-xs text-primary hover:underline">
          ← Voltar para o painel dela
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">Vendas · {profile.full_name}</h1>
      </div>
      {dados ? (
        <MinhasVendasLista dados={dados} dias={dias} profileId={id} hrefPeriodo={(d) => `?dias=${d}`} />
      ) : (
        <p className="text-sm text-muted">Não foi possível carregar as vendas (ela tem código W no cadastro?).</p>
      )}
    </div>
  );
}
