import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSalesHistoryFor, listContactDateSummariesFor } from "@/lib/data/contacts";
import {
  expedienteDeHoje,
  formatarHora,
  lembretesTelegram,
  pagamentosLinks,
  painelVendedora,
  PERIODOS_PAINEL,
  periodoPainel,
  relatorioDeHoje,
} from "@/lib/data/portal";
import { addDays, todayInSaoPaulo } from "@/lib/date";
import { getEmployeeAiUrl, getEmployeeSiteUrl } from "@/lib/employee-site";
import { PainelVendedoraCards } from "@/components/painel-vendedora-cards";
import { PageHeader } from "@/components/page-header";
import { PagamentosLinks } from "@/components/pagamentos-links";
import { TelegramLembretes } from "@/components/telegram-lembretes";
import { DateList } from "@/app/(employee)/dashboard/date-list";
import { MonthlyGoal } from "@/app/(employee)/dashboard/monthly-goal";
import { MySalesChart } from "@/app/(employee)/dashboard/my-sales-chart";
import { Podium } from "@/app/(employee)/dashboard/podium";

// Mesmos periodos da tela inicial dela (parametro ?links=).
const PERIODOS_LINKS = [
  { chave: "hoje", label: "Hoje", dias: 0 },
  { chave: "7", label: "7 dias", dias: 6 },
  { chave: "30", label: "30 dias", dias: 29 },
] as const;

// "Ver como": a tela inicial da vendedora exatamente como ela ve (mesmos blocos e dados),
// so leitura para o CEO. Cada entrada fica registrada em portal_acessos_admin.
export default async function VerComoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ links?: string; p?: string }>;
}) {
  const { id } = await params;
  const { links: linksParam, p: periodoParam } = await searchParams;
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (!profile) notFound();

  await supabase.rpc("portal_registrar_ver_como", { p_alvo: id });

  const periodo = periodoPainel(periodoParam, "7");
  const periodoLinks = PERIODOS_LINKS.find((p) => p.chave === linksParam) ?? PERIODOS_LINKS[0];
  const hoje = todayInSaoPaulo();
  const [expediente, relatorio, dateSummaries, telegram, salesHistory, pagamentos, painel] = await Promise.all([
    expedienteDeHoje(id),
    relatorioDeHoje(id),
    listContactDateSummariesFor(id),
    lembretesTelegram(id, 30, 100),
    getSalesHistoryFor(id),
    pagamentosLinks(id, addDays(hoje, -periodoLinks.dias), hoje),
    painelVendedora(id, periodo.dias),
  ]);

  const now = new Date();
  const monthToDateTotal = painel
    ? Number(painel.mes.vendas_valor)
    : salesHistory
        .filter((sale) => {
          const d = new Date(sale.converted_at);
          return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
        })
        .reduce((sum, sale) => sum + sale.last_purchase_value, 0);

  // Menu lateral dela (mesma ordem do portal da vendedora), apontando para o equivalente no admin.
  const siteUrl = getEmployeeSiteUrl(profile.full_name);
  const aiUrl = getEmployeeAiUrl(profile.full_name);
  const menu: { label: string; href?: string; externo?: boolean; emBreve?: boolean }[] = [
    { label: "Minhas vendas", href: `/admin/equipe/${id}/vendas` },
    { label: "Meus contatos", href: `/admin/equipe/${id}/ver-como` },
    { label: "Fechar o dia", href: `/admin/equipe/${id}` },
    ...(siteUrl ? [{ label: "Meu site", href: siteUrl, externo: true }] : []),
    { label: "IA WeCare", href: aiUrl, externo: true },
    { label: "Bot de avisos", href: "https://t.me/agenciawecare_bot", externo: true },
    { label: "Agente", emBreve: true },
    { label: "Reunião", emBreve: true },
    { label: "CRM", href: "/admin/crm" },
    { label: "Vitrine de Sites", href: "/admin/vitrine" },
  ];

  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-10 space-y-3 rounded-2xl border border-primary/40 bg-primary/15 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            Você está vendo exatamente a tela de {profile.full_name} · só leitura
          </p>
          <Link href={`/admin/equipe/${id}`} className="btn-vidro">
            Sair do modo Ver como
          </Link>
        </div>
        <nav className="flex flex-wrap gap-1.5 text-xs">
          <span className="py-1 pr-1 text-muted">Menu dela:</span>
          {menu.map((m) =>
            m.emBreve || !m.href ? (
              <span key={m.label} className="rounded-full bg-white/5 px-2.5 py-1 text-muted">
                {m.label} <span className="text-[10px] uppercase">em breve</span>
              </span>
            ) : (
              <Link
                key={m.label}
                href={m.href}
                target={m.externo ? "_blank" : undefined}
                className="rounded-full bg-white/10 px-2.5 py-1 text-foreground hover:bg-white/20"
              >
                {m.label}
                {m.externo ? " ↗" : ""}
              </Link>
            ),
          )}
        </nav>
      </div>

      <div className="card-glass p-4 text-sm text-muted">
        {expediente
          ? `Dia aberto às ${formatarHora(expediente.aberto_em)}.`
          : "Ela ainda não abriu o dia hoje: ao entrar, o painel dela pede a assinatura antes desta tela."}{" "}
        {relatorio && `Dia fechado e assinado às ${formatarHora(relatorio.assinado_em)}.`}
      </div>

      <PageHeader
        title="Meus lembretes"
        description="Cadastre quando e quem contatar — o aviso chega automaticamente pelo Telegram na data certa."
      />

      {painel && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">Meu desempenho</h2>
            <div className="flex flex-wrap items-center gap-2">
              <nav className="barra-vidro">
                {PERIODOS_PAINEL.map((p) => (
                  <Link
                    key={p.chave}
                    href={`?p=${p.chave}&links=${periodoLinks.chave}`}
                    scroll={false}
                    className={p.chave === periodo.chave ? "ativo" : ""}
                  >
                    {p.label}
                  </Link>
                ))}
              </nav>
              <Link href={`/admin/equipe/${id}/vendas`} className="btn-vidro btn-vidro-ativo">
                Minhas vendas
              </Link>
            </div>
          </div>
          <PainelVendedoraCards painel={painel} />
        </section>
      )}

      <MonthlyGoal monthToDateTotal={monthToDateTotal} goal={profile.monthly_goal} />

      <MySalesChart entries={salesHistory} />

      {pagamentos && (
        <PagamentosLinks
          dados={pagamentos}
          periodoAtivo={periodoLinks.chave}
          periodos={PERIODOS_LINKS.map((p) => ({ chave: p.chave, label: p.label, href: `?links=${p.chave}&p=${periodo.chave}` }))}
          telegram={{ profileId: id, dias: periodoLinks.dias + 1 }}
        />
      )}

      {telegram && <TelegramLembretes dados={telegram} mostrarLista />}

      <div>
        <h2 className="mb-3 text-sm font-bold text-foreground">Próximos contatos</h2>
        {dateSummaries.length === 0 ? (
          <div className="card-glass p-6 text-center text-sm text-muted">Nenhum lembrete cadastrado ainda.</div>
        ) : (
          <DateList dates={dateSummaries} hrefDia={`/admin/funcionario/${id}`} />
        )}
      </div>

      <Podium />
    </div>
  );
}
