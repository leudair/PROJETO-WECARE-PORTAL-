import { requireAdmin } from "@/lib/data/auth";
import { getEmployeeAiUrl } from "@/lib/employee-site";
import { IaWecareQuadro } from "@/components/ia-wecare-quadro";
import { PageHeader } from "@/components/page-header";

export default async function AdminIaWecarePage() {
  const profile = await requireAdmin();
  return (
    <div className="space-y-6">
      <PageHeader title="IA WeCare" description="A IA que atende e vende pelo link. Copie o link e mande para o cliente." />
      <IaWecareQuadro url={getEmployeeAiUrl(profile.full_name)} />
    </div>
  );
}
