// Conteudo real do prompt original do template nora-vale (fotografa de retrato e moda).
export const site = {
  name: "Nora Vale",
  nav: [
    { label: "Trabalho", href: "#rolo" },
    { label: "Sobre", href: "#" },
    { label: "Serviços", href: "#" },
    { label: "Diário", href: "#" },
  ],
  cta: "Agendar um ensaio",
  manifesto: "Toda imagem começa no escuro. Eu fotografo o momento antes dela vir à tona.",
  bar: { title: "Still Water", place: "Milão ©2026" },
  services: ["Retratos", "Moda", "Campanhas", "Editorial", "Beleza"],
  craft: ["Direção de arte", "Casting", "Retoque", "Impressão em laboratório", "Filme e digital", "Motion"],
  rights: ["Todas as fotos feitas em locação.", "Todos os direitos reservados."],
  cta2: "Vamos revelar a sua",
};

const CAPTIONS = [
  "Tensão superficial",
  "Íris, molhada",
  "Linha d'água",
  "Meio submersa",
  "Vista de baixo",
  "Respiração",
  "Tremor",
  "Luz de segurança",
  "Flutuando",
  "Ensaio seco",
  "Depois",
  "Borda",
];

const ASSETS = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/nora-vale";

export const cards = CAPTIONS.map((caption, i) => ({
  n: String(i + 1).padStart(2, "0"),
  caption,
  url: `${ASSETS}/cards/card_${String(i + 1).padStart(2, "0")}.webp`,
}));

export const assets = {
  heroPoster: `${ASSETS}/img/hero_poster.webp`,
};
