export const BRAND = "Melune";
export const WORD = "melune";

export const heroLine = "Explore a ciência do seu sono. Só com o seu celular.";

export const nav = [
  { label: "Sobre", href: "#app" },
  { label: "Como funciona", href: "#features" },
];

export const sectionLabel = `O app ${BRAND}`;
export const aboutTitle = ["um pouco de percepção.", "uma noite melhor."];

export const features = [
  {
    title: "Veja seu sono",
    body: "Tenha uma visão clara da sua noite, do momento em que você pega no sono até a hora de acordar. Duração, horário de dormir e tendências, tudo numa visão só.",
  },
  {
    title: "Encontre seus padrões",
    body: "Explore como seu sono muda de noite pra noite e de semana pra semana. Perceba seus horários habituais e as manhãs em que você se sente mais descansado.",
  },
  {
    title: "Conecte os pontos",
    body: "Seu dia deixa pistas sobre sua noite. Registre hábitos, humor e energia junto do sono pra descobrir quais rotinas acompanham suas noites mais tranquilas.",
  },
  {
    title: "Faça do descanso um ritual",
    body: "Dê a si mesmo um lembrete gentil pra desacelerar quando o dia termina. Defina uma meta de horário e construa uma rotina no seu próprio ritmo.",
  },
];

export const footer = {
  left: ["Noites mais leves.", "Manhãs mais claras."],
  right: ["© 2026 Melune", "Todos os direitos reservados"],
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/melune";

export const assets = {
  mark: `${STORAGE_BASE}/mark.svg`,
  wordmark: `${STORAGE_BASE}/melune-wordmark.svg`,
};
