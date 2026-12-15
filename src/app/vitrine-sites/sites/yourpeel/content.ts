// Conteudo real do prompt original do template yourpeel (Your*peel — 1st Collection).
export const hero = {
  label: "Black peel",
  collection: ["1ª COLEÇÃO", "2026©"],
  specs: [
    ["PELE, CASCA, FORMA", "PESO ZERO"],
    ["TAMANHOS XS—XXL", "UNISSEX"],
  ],
  product: ["CAMISETA OVERSIZED", "01 — PRETA"],
  notes: [
    ["Uma casca de jersey", "pesado que mantém a", "forma, sem ninguém dentro."],
    ["Cortada para se mover como", "uma segunda pele, vazia."],
  ],
  title: ["Black", "peel"],
  body: [
    "Jersey orgânico 280 gsm tingido na peça,",
    "modelado para manter a forma como uma casca",
    "sem corpo dentro.",
  ],
  block: ["DESCUBRA UMA SÉRIE DE CAMISETAS", "DE CORTE PESADO EM PRETO E BONE WHITE", "FEITAS PARA ANDAR SOZINHAS"],
};

export const craft = {
  label: "We craft human peel",
  titleA: "We Craft",
  titleB: "human peel",
  note: ["Cada camiseta é modelada para manter", "sua forma sozinha, então se move como pele", "mesmo sem ninguém dentro."],
  button: "Ver coleção completa",
  foot: [
    ["FEITAS À MÃO", "EM LOTES PEQUENOS"],
    ["DROP 01", "DISPONÍVEL AGORA"],
  ],
};

export const brand = { name: "Your*peel" };

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/yourpeel";

export const assets = {
  cover: `${STORAGE_BASE}/cover.2ecd7724.jpg`,
};
