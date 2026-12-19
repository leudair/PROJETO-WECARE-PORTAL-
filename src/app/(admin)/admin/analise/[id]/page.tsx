import { AnaliseDetalhe } from "@/components/analise-perfil/paginas";

export const maxDuration = 180;

export default async function AdminAnaliseDetalhePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pacote?: string }>;
}) {
  const [{ id }, { pacote }] = await Promise.all([params, searchParams]);
  return <AnaliseDetalhe base="/admin/analise" id={id} comPacote={pacote !== "0"} />;
}
