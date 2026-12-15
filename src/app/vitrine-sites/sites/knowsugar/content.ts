export const site = {
  brand: "KnowSugar",
  headlineSans: "Conheça seu açúcar.",
  headlineSerif: "Proteja seu futuro.",
  lead1a: "Mais de ",
  lead1Strong: "[540 milhões]",
  lead1b: " de adultos no mundo vivem com diabetes.",
  lead1c: "Quase metade não sabe que já está em risco.",
  lead2: "O açúcar no sangue muda silenciosamente por anos. Entender seus números hoje pode ajudar a prevenir problemas sérios de saúde amanhã.",
  cta1: "Fazer teste de risco",
  cta2: "Aprender o básico",
};

export const insights = {
  headlineSans: "Números pequenos.",
  headlineSerif: "Grandes consequências.",
  note: "O açúcar no sangue é um dos indicadores mais claros da saúde metabólica a longo prazo. Entender como ele muda pode ajudar a prevenir problemas antes que os sintomas apareçam.",
  cards: [
    {
      number: "01",
      title: "Nutrição",
      subtitle: "A comida molda cada medição",
      text: "Refeições equilibradas desaceleram picos de glicose e ajudam a manter energia estável ao longo do dia.",
    },
    {
      number: "02",
      title: "Recuperação",
      subtitle: "O sono muda seu açúcar",
      text: "Uma noite mal dormida já pode afetar a sensibilidade à insulina.",
    },
    {
      number: "03",
      title: "Movimento",
      subtitle: "Cada passo conta",
      text: "A atividade física melhora naturalmente a capacidade do corpo de regular a glicose.",
    },
    {
      number: "04",
      title: "Prevenção",
      subtitle: "A consciência vem primeiro",
      text: "Conhecer sua referência é, muitas vezes, o primeiro passo pra prevenir complicações sérias.",
    },
  ],
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/knowsugar";

export const assets = {
  logo: `${STORAGE_BASE}/logo.svg`,
  cube: `${STORAGE_BASE}/cube.webp`,
  figure: `${STORAGE_BASE}/figure.webp`,
};
