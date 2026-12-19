import { requireAdmin } from "@/lib/data/auth";
import { logout } from "@/app/logout-action";
import { AgenteFlutuante } from "@/components/agente-flutuante";
import { Sidebar, type SidebarNavItem } from "@/components/sidebar";
import {
  AiIcon,
  CalculatorIcon,
  CrmIcon,
  MeetingIcon,
  OverviewIcon,
  EmployeesIcon,
  FinanceIcon,
  RadarIcon,
  SettingsIcon,
  BellIcon,
  ShowcaseIcon,
  SiteIcon,
  TelegramIcon,
} from "@/components/icons";
import { getEmployeeSiteUrl } from "@/lib/employee-site";
import { ReuniaoPanel } from "./admin/reuniao/ReuniaoPanel";

const ROLE_LABEL: Record<string, string> = {
  admin: "CEO",
  manager: "Gerente",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireAdmin();
  const mySiteUrl = getEmployeeSiteUrl(profile.full_name);

  const navItems: SidebarNavItem[] = [
    { href: "/admin", label: "Visão geral", icon: <OverviewIcon className="h-5 w-5" /> },
    // Area do Investidor: so o CEO (gerente nao ve).
    ...(profile.role === "admin"
      ? [{ href: "/admin/investidor", label: "Investidor", icon: <FinanceIcon className="h-5 w-5" /> }]
      : []),
    { href: "/admin/equipe", label: "Equipe hoje", icon: <BellIcon className="h-5 w-5" />, matchPrefix: true },
    { href: "/admin/contatos", label: "Contatos", icon: <EmployeesIcon className="h-5 w-5" /> },
    { href: "/financeiro", label: "Financeiro", icon: <FinanceIcon className="h-5 w-5" />, matchPrefix: true },
    { href: "/admin/employees", label: "Funcionários", icon: <EmployeesIcon className="h-5 w-5" /> },
    { href: "/admin/meu-codigo", label: "Meu código", icon: <SettingsIcon className="h-5 w-5" /> },
    // "Mensagens" (funil de lead) em stand-by — pedido pra tirar do menu sem
    // apagar a tela/dados, pra religar depois se decidirem usar.
    ...(mySiteUrl ? [{ href: mySiteUrl, label: "Meu site", icon: <SiteIcon className="h-5 w-5" />, external: true }] : []),
    { href: "/admin/ia", label: "IA WeCare", icon: <AiIcon className="h-5 w-5" /> },
    { href: "https://radar.portalwecare.com.br", label: "Análise de perfil", icon: <RadarIcon className="h-5 w-5" />, external: true },
    // Abaixo do Radar, a pedido: CRM da equipe, com acesso de W1 ao ultimo W cadastrado.
    { href: "/admin/crm", label: "CRM da equipe", icon: <CrmIcon className="h-5 w-5" /> },
    { href: "/admin/vitrine", label: "Vitrine de Sites", icon: <ShowcaseIcon className="h-5 w-5" /> },
    { href: "https://t.me/agenciawecare_bot", label: "Bot de avisos", icon: <TelegramIcon className="h-5 w-5" />, external: true },
    // Agente conectado na plataforma (selecionar clientes por criterio, ver vendas da IA, etc) — ainda nao existe.
    { href: "#", label: "Agente", icon: <AiIcon className="h-5 w-5" />, disabled: true },
    { href: "#", label: "Reunião", icon: <MeetingIcon className="h-5 w-5" />, panelContent: <ReuniaoPanel /> },
    { href: "/calculadora.html", label: "Calculadora", icon: <CalculatorIcon className="h-5 w-5" />, panel: "/calculadora.html" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <Sidebar navItems={navItems} userName={profile.full_name} roleLabel={ROLE_LABEL[profile.role] ?? profile.role} logoutAction={logout} profileHref="/admin/equipe" avatarUrl={profile.avatar_url} />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
      <AgenteFlutuante />
    </div>
  );
}
