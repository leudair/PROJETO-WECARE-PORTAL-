// Conteudo real do prompt original do template drift-school (Tireskim).
export const hero = {
  labelLeft: "Primeira escola de drift",
  labelRight: "Com estrelas de verdade ensinando",
  lead: "Da sua primeira derrapada até uma volta completa. Aprenda a controlar o carro além do limite.",
  cta: "Sentir o cheiro de pneu queimado",
  mega: "TIRE SKIM",
};

export const instructors = [
  {
    name: "Sean Kowalski",
    role: "Instrutor-chefe de drift",
    bio: "Da sua primeira contra-esterçada até uma volta limpa e controlada. Sean ajuda você a entender o que o carro está fazendo — e o que fazer a seguir.",
    number: "INSTRUTOR 01",
    car: "Halvik S6",
    avatar: "sean.webp",
    stage: "sean-car.webp",
    stats: ["12 anos de experiência", "32 prêmios internacionais", "5 anos de ensino"],
    button: "Treinar com o Sean",
  },
  {
    name: "Alex Mercer",
    role: "Instrutor de drift",
    bio: "Encontre seu ritmo, segure sua linha e conecte cada curva. Alex ensina você a transformar derrapadas isoladas em uma corrida fluida.",
    number: "INSTRUTOR 02",
    car: "Solvane GT9",
    avatar: "alex.webp",
    stage: "alex-car.webp",
    stats: ["9 anos de experiência", "24 eventos regionais de drift", "4 anos de experiência ensinando"],
    button: "Treinar com o Alex",
  },
];

export const basics = {
  headlineA: "Ninguém começa de lado.",
  headlineB: "Depois você aprende a dominar o ângulo.",
  lead: "A gente começa pelo fundamento, depois constrói sua confiança uma derrapada controlada de cada vez.",
  steps: ["01 — Controle do carro", "02 — Início de derrapada", "03 — Conectando curvas"],
  cta: "Sentir o cheiro de pneu queimado",
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/drift-school";

export const assets = {
  logo: `${STORAGE_BASE}/logo.svg`,
  asphalt: `${STORAGE_BASE}/asphalt.webp`,
  car: `${STORAGE_BASE}/car.webp`,
  sean: `${STORAGE_BASE}/sean.webp`,
  alex: `${STORAGE_BASE}/alex.webp`,
  seanCar: `${STORAGE_BASE}/sean-car.webp`,
  alexCar: `${STORAGE_BASE}/alex-car.webp`,
};
