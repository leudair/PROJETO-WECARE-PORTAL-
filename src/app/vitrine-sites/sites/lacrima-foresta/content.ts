export const site = {
  brand: "Lacrima Foresta",
  headline1: "Nature's",
  headline1Serif: "C",
  headline1Rest: "are",
  headline2: "In Every Drop",
  copy: "Uma coleção limitada de óleos naturais para a pele, com um conteúdo de nutrientes incomparável.",
};

export const pure = {
  statement: "Pure.",
  line2: "Não porque removemos.",
  line3: "Porque preservamos.",
  cards: [
    { number: "01", label: "97% óleo natural", photo: "card-oil.webp" },
    { number: "02", label: "Sem fragrância sintética", photo: "card-fragrance.webp" },
    { number: "03", label: "Extração a frio", photo: "card-extraction.webp" },
  ],
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/lacrima-foresta";

export const assets = {
  logo: `${STORAGE_BASE}/logo.svg`,
  sky: `${STORAGE_BASE}/sky.webp`,
  sphere: `${STORAGE_BASE}/sphere.webp`,
  card: (file: string) => `${STORAGE_BASE}/${file}`,
};
