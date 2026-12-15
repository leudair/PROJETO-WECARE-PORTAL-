export const site = {
  brand: "Round Metal",
  productName: "Golden Wings",
  hero: "An expressão de elegância atemporal, onde o ouro esculpido encontra o brilho de um único diamante. Feito para captar a luz e marcar cada momento.",
  titleLeft: "Golden",
  titleRight: "wings",
};

export const nav = [
  { href: "#colecao", label: "Coleção" },
  { href: "#sobre", label: "Sobre" },
  { href: "#contato", label: "Contato" },
];

export const gold = {
  heading: "Pure Gold",
  para: "Duas asas se fecham ao redor do dedo, pena sobre pena, como se o anel tivesse acabado de pousar. Esculpido em ouro 18K quente e polido à mão, cada uma reflete a luz à sua maneira.",
  stone: {
    index: "01 — 03",
    label: "A pedra",
    text: "Um único brilhante redondo, encravado baixo num engaste polido entre as asas.",
  },
  wings: {
    index: "02 — 03",
    label: "As asas",
    text: "Cada pena é modelada à mão, fundida em ouro 18K e finalizada uma a uma.",
  },
};

export const gem = {
  heading: "Pure Gem",
  paraLeft:
    "No coração de Golden Wings está um único diamante brilhante redondo. Cinquenta e sete facetas cortadas para devolver cada raio de luz, escolhidas a olho por fogo e clareza, nunca só pelo tamanho.",
  paraRight:
    "O engaste protege o friso e deixa a pedra rente ao ouro, para que nada prenda e nada distraia. Só metal, luz e um único ponto de brilho.",
  meta: {
    index: "03 — 03",
    label: "Certificado",
    text: "Diamante natural, 0.30 ct, cor G, pureza VS1, lapidação excelente.",
  },
};

export const photoCaptions = [
  "Anel Golden Wings — diamante num engaste polido",
  "Anel Golden Wings em ouro 18K",
  "Penas de ouro esculpidas, macro",
];

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/round-metal";

export const assets = {
  logo: `${STORAGE_BASE}/img/logo.svg`,
  heroBg: `${STORAGE_BASE}/img/bg.webp`,
  photo: (n: 1 | 2 | 3) => ({
    bg: `${STORAGE_BASE}/img/photo-${n}-bg.webp`,
    ring: `${STORAGE_BASE}/img/photo-${n}-ring.webp`,
  }),
};

// Licenca do modelo 3D original (CC BY 4.0) usado pelo template do uberdesigner
// pra gerar essas fotos do anel — credito obrigatorio mesmo nessa versao
// simplificada que so usa as imagens renderizadas, nao o modelo 3D.
export const modelCredit = "Modelo do anel: “528 - Ring Wings” por Lizardsking (Sketchfab), CC BY 4.0, modificado.";
