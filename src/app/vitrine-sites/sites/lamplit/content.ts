// Conteudo real do prompt original do template lamplit (estudio "Quillon").
// O original e um livro 3D em WebGL numa mesa iluminada por abajur, com paginas
// que viram e tocam video ao passar o mouse. Na versao simplificada isso vira
// uma grade estatica com os mesmos 21 trabalhos (posteres reais) e titulos/tags.
export const studio = {
  name: "Quillon",
  contact: "mailto:hello@quillon.studio",
};

export const hero = {
  title: "Um portfólio interativo para você explorar",
  text: "Veja os trabalhos que já construímos, projeto a projeto.",
  cta: "Fale conosco",
};

const TAG_PT: Record<string, string> = {
  saas: "SaaS",
  beauty: "Beleza",
  fintech: "Fintech",
  health: "Saúde",
  fashion: "Moda",
  photography: "Fotografia",
  education: "Educação",
  travel: "Viagem",
  ai: "Inteligência Artificial",
  art: "Arte",
  "e-commerce": "E-commerce",
};

export type Case = { slug: string; title: string; tag: string };

const RAW_CASES: { slug: string; title: string; tag: string }[] = [
  { slug: "easylog", title: "Easylog", tag: "saas" },
  { slug: "lucid", title: "Lucid", tag: "saas" },
  { slug: "lacrima-foresta", title: "Lacrima Foresta", tag: "beauty" },
  { slug: "portale", title: "Portale", tag: "fintech" },
  { slug: "knowsugar", title: "Knowsugar", tag: "health" },
  { slug: "lucent", title: "Lucent", tag: "health" },
  { slug: "metal-piece", title: "Metal Piece", tag: "fashion" },
  { slug: "hard-agate", title: "Hard Agate", tag: "beauty" },
  { slug: "wild-gallery", title: "Wild Gallery", tag: "photography" },
  { slug: "chest-pro", title: "Chest Pro", tag: "education" },
  { slug: "duo-card", title: "Duo Card", tag: "travel" },
  { slug: "kernel-code", title: "Kernel Code", tag: "education" },
  { slug: "moorline", title: "Moorline", tag: "ai" },
  { slug: "planets", title: "Planets", tag: "travel" },
  { slug: "drift-school", title: "Drift School", tag: "education" },
  { slug: "dj-zak", title: "DJ Zak", tag: "art" },
  { slug: "alpha-project", title: "Alpha Project", tag: "ai" },
  { slug: "ostrel", title: "Ostrel", tag: "e-commerce" },
  { slug: "nyblo-one", title: "Nyblo One", tag: "e-commerce" },
  { slug: "orvane-cup", title: "Orvane Cup", tag: "education" },
  { slug: "detent", title: "Detent", tag: "e-commerce" },
];

export const cases: Case[] = RAW_CASES.map((c) => ({ ...c, tag: TAG_PT[c.tag] ?? c.tag }));

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/lamplit";

export const assets = {
  logo: `${STORAGE_BASE}/logo.svg`,
};

export const poster = (slug: string) => `${STORAGE_BASE}/case-${slug}.jpg`;

export const footer = {
  note: "Trabalho selecionado · 2026",
  thanks: "Obrigado por olhar.",
};
