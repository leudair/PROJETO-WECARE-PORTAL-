export const site = {
  brand: "Hard Agate",
  intro: "Notas minerais escuras moldadas por fumaça, madeiras e especiarias frias.",
  headlineSans: "The scent",
  headlineSerif: "of stones",
  lead: "Um perfume mineral feito para presença — discreto, preciso e inconfundivelmente masculino.",
};

export const story = {
  headlineSans1: "The scent",
  headlineSerif1: "of Strength",
  headlineSans2: "Confidence without",
  headlineSans3: "the noise.",
  accent: "O perfume dura até ",
  accentHighlight: "48 horas",
  paragraph:
    "Hard Agate se instala perto da pele — madeiras secas, resina escura e calor mineral que se revelam devagar com o tempo.",
};

export const notes = {
  headlineSans: "Cut from",
  headlineSerif: "the elements.",
  paragraph: "Um estudo em contraste — clareza mineral fria contra o calor de madeiras, couro e resina.",
  volume: "Eau de Parfum · 100 ml",
  cards: [
    { title: "01 / TOP", items: ["Pimenta preta", "Bergamota", "Zimbro"] },
    { title: "02 / HEART", items: ["Sílex", "Cedro", "Íris"] },
    { title: "03 / BASE", items: ["Couro escuro", "Vetiver", "Labdano"] },
  ],
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/hard-agate";

export const assets = {
  logo: `${STORAGE_BASE}/logo.svg`,
  bottle: `${STORAGE_BASE}/bottle-tilted.webp`,
  rock: `${STORAGE_BASE}/scene3.webp`,
};
