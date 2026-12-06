import { PageHeader } from "@/components/page-header";
import { ChatAgenteFinanceiro } from "./chat-agente-financeiro";

export default function AgenteFinanceiroPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Agente financeiro"
        description="Pergunte sobre os números já lançados — faturamento, custos e lucro dos últimos meses, por funcionária."
      />
      <ChatAgenteFinanceiro />
    </div>
  );
}
