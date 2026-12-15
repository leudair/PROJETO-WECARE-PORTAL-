// Conteudo real do prompt original do template mersoie (MerSoie — Carrés de Soie).
export const brand = "MerSoie";

export interface Palette {
  bg: string;
  a: string;
  band: string;
}

export interface Scarf {
  name: string;
  sub: string;
  n: number;
  desc: string;
  pal: Palette;
}

export const scarves: Scarf[] = [
  {
    name: "Azur",
    sub: "Treillage",
    n: 12,
    desc: "Azur é uma treliça de flores de quatro pétalas traçada em azul da manhã — a primeira luz sobre o rio, quando a água ainda guarda a cor do céu.",
    pal: { bg: "#bcd1e8", a: "#f4efe3", band: "#7393bb" },
  },
  {
    name: "Lilas",
    sub: "Rosace",
    n: 8,
    desc: "Lilas se desdobra de uma única roseta, como ondas se espalhando de uma pedra lançada em água de lavanda ao entardecer.",
    pal: { bg: "#d6cbe9", a: "#8f7fb8", band: "#9b8bc3" },
  },
  {
    name: "Sable",
    sub: "Chaîne",
    n: 15,
    desc: "Sable une uma corrente de elos entrelaçados sobre areia morna de duna, cruzada por uma faixa na cor da praia no fim da tarde.",
    pal: { bg: "#ead9bc", a: "#b99668", band: "#c4a477" },
  },
  {
    name: "Crème",
    sub: "Quadrillage",
    n: 10,
    desc: "Crème traz um quadriculado tranquilo de creme e céu, envolto em louros — um tecido para o dia mais calmo do verão, dobrado uma vez e levado para todo lugar.",
    pal: { bg: "#f4ecdb", a: "#8fa8cf", band: "#8fa8cf" },
  },
  {
    name: "Brume",
    sub: "Plume",
    n: 6,
    desc: "Brume esmaece de azul-névoa a areia através de uma coroa de penas, do jeito que a neblina se levanta da água pouco antes do meio-dia.",
    pal: { bg: "#c9c9ea", a: "#8d97c8", band: "#a4aedb" },
  },
];

export const copy = {
  size: "90x90 cm",
  materials: "100% seda Mulberry.",
  cta: "Comprar agora",
  menu: ["A Coleção", "Nossa História", "Artesanato", "A Arte da Seda"],
};
