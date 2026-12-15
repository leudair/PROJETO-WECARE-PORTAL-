export const site = {
  brand: "FLEUR / ZERO",
  tagline: "The Conservatory",
  intro:
    "Quatro flores, quatro materiais, quatro perfumes. Cada capítulo da casa FLEUR / ZERO é um espécime parado no tempo, com seu próprio frasco.",
};

export type Chapter = {
  number: string;
  kicker: string;
  title: string;
  material: string;
  notes: string[];
  gesture: string;
  accent: string;
};

export const chapters: Chapter[] = [
  {
    number: "01",
    kicker: "Glacial",
    title: "glacial",
    material: "Vidro vivo",
    notes: ["Íris", "Ar mineral", "Almíscar branco"],
    gesture: "Mova o cursor pra guiar a luz",
    accent: "#cfe3e8",
  },
  {
    number: "02",
    kicker: "Obsidian",
    title: "obsidian",
    material: "Cristal fraturado",
    notes: ["Chá preto", "Vetiver", "Madeiras defumadas"],
    gesture: "Segure pra abrir os cacos",
    accent: "#2a2a2e",
  },
  {
    number: "03",
    kicker: "Tide",
    title: "tide",
    material: "Água suspensa",
    notes: ["Funcho do mar", "Ar salgado", "Ambrette"],
    gesture: "Clique pra criar uma onda",
    accent: "#9fc3cf",
  },
  {
    number: "04",
    kicker: "Loam",
    title: "loam",
    material: "Solo vivo",
    notes: ["Gálbano", "Terra molhada", "Raiz de cedro"],
    gesture: "Mova o cursor pra despertar a brisa",
    accent: "#8a6a4a",
  },
];
