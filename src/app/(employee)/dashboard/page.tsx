import { requireProfile } from "@/lib/data/auth";
import { getOwnSalesHistory, listOwnContactDateSummaries } from "@/lib/data/contacts";
import { addDays, todayInSaoPaulo } from "@/lib/date";
import { lembretesTelegram, pagamentosLinks } from "@/lib/data/portal";
import { PageHeader } from "@/components/page-header";
import { PagamentosLinks } from "@/components/pagamentos-links";
import { TelegramLembretes } from "@/components/telegram-lembretes";
import { DateJump } from "./date-jump";
import { DateList } from "./date-list";
import { MonthlyGoal } from "./monthly-goal";
import { MySalesChart } from "./my-sales-chart";
import { NewContactModal } from "./new-contact-modal";
import { Podium } from "./podium";

// Periodos do bloco "Meus links de pagamento" (parametro ?links= na URL).
const PERIODOS_LINKS = [
  { chave: "hoje", label: "Hoje", dias: 0 },
  { chave: "7", label: "7 dias", dias: 6 },
  { chave: "30", label: "30 dias", dias: 29 },
] as const;

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ links?: string }> }) {
  const profile = await requireProfile();
  const { links: linksParam } = await searchParams;
  const periodoLinks = PERIODOS_LINKS.find((p) => p.chave === linksParam) ?? PERIODOS_LINKS[0];
  const hoje = todayInSaoPaulo();
  const [dateSummaries, telegram, salesHistory, pagamentos] = await Promise.all([
    listOwnContactDateSummaries(),
    lembretesTelegram(profile.id, 30, 100),
    getOwnSalesHistory(),
    pagamentosLinks(profile.id, addDays(hoje, -periodoLinks.dias), hoje),
  ]);

  const now = new Date();
  const monthToDateTotal = salesHistory
    .filter((sale) => {
      const d = new Date(sale.converted_at);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    })
    .reduce((sum, sale) => sum + sale.last_purchase_value, 0);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Meus lembretes"
        description="Cadastre quando e quem contatar — o aviso chega automaticamente pelo Telegram na data certa."
        action={<NewContactModal />}
      />

      <MonthlyGoal monthToDateTotal={monthToDateTotal} goal={profile.monthly_goal} />

      <MySalesChart entries={salesHistory} />

      {pagamentos && (
        <PagamentosLinks
          dados={pagamentos}
          periodoAtivo={periodoLinks.chave}
          periodos={PERIODOS_LINKS.map((p) => ({ chave: p.chave, label: p.label, href: `?links=${p.chave}` }))}
        />
      )}

      {telegram && <TelegramLembretes dados={telegram} mostrarLista />}

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-foreground">Próximos contatos</h2>
          <DateJump today={hoje} />
        </div>

        {dateSummaries.length === 0 ? (
          <div className="card-glass p-6 text-center text-sm text-muted">Nenhum lembrete cadastrado ainda.</div>
        ) : (
          <DateList dates={dateSummaries} />
        )}
      </div>

      <Podium />
    </div>
  );
}
