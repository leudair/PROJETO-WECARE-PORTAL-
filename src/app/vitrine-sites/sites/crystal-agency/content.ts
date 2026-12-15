// Conteudo real do prompt original do template crystal-agency (Lumifacet).
export const site = {
  name: "Lumifacet",
  wordmark: "LUMIFACET",
  nav: { about: "Sobre", works: "Trabalhos", contact: "Fale conosco" },
  intro: ["Uma agência de design", "independente que ajuda marcas", "a encontrar seu próprio caráter no", "ambiente digital."],
  place: "Baseados em San Francisco",
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/crystal-agency";

export const assets = {
  logo: `${STORAGE_BASE}/logo.svg`,
  lily: `${STORAGE_BASE}/flower-crystal.png`,
};
