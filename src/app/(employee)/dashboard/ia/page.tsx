import { requireProfile } from "@/lib/data/auth";
import { getEmployeeAiUrl } from "@/lib/employee-site";
import { IaWecareQuadro } from "@/components/ia-wecare-quadro";
import { PageHeader } from "@/components/page-header";

// IA WeCare dentro do painel da vendedora (com o link dela, que registra a venda no nome dela).
export default async function IaWecarePage() {
  const profile = await requireProfile();
  return (
    <div className="space-y-6">
      <PageHeader title="IA WeCare" description="A IA que atende e vende pelo seu link. Copie o link e mande para o cliente." />
      <IaWecareQuadro url={getEmployeeAiUrl(profile.full_name)} />
    </div>
  );
}
