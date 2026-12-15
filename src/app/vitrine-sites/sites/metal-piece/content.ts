export const site = {
  brand: "Metal Piece",
  author: "By Alex Woodstock",
  titleLine1: "CHOOSE YOUR",
  titleLine2: "TREASURE",
  lead: "Handcrafted jewelry in which a piece of precious metal comes to life, takes on its own character, and becomes a part of you.",
};

export const philosophy = {
  heading: "My philosophy",
  sub: "Jewelry shaped by patience, material and detail.",
  statement:
    "Made slowly, meant to stay. Each piece takes shape through metal, texture and detail — jewelry made to become part of your story.",
  note: "Every piece is unique. Each curve, relief and polished surface reveals more character with time.",
};

export const collection = {
  heading: "Find the one that feels yours",
  lead: "Five distinct pieces, each built around its own form, rhythm and symbolism. Explore the collection and choose the one that speaks to you.",
  points: [
    {
      title: "Made by hand",
      text: "Each piece is shaped and finished individually, preserving the subtle marks that make it unique.",
    },
    {
      title: "Made to endure",
      text: "Precious metals, lasting forms and details designed to grow more personal with time.",
    },
  ],
};

export type Ring = {
  slug: string;
  name: string;
  material: string;
  items: string;
};

export const rings: Ring[] = [
  { slug: "arcane-loop", name: "Arcane Loop", material: "Gold.", items: "5 left." },
  { slug: "quiet-bloom", name: "Quiet Bloom", material: "Gold. Diamond.", items: "2 left." },
  { slug: "flora-ring", name: "Flora Ring", material: "Gold. Diamond.", items: "3 left." },
  { slug: "sacred-orbit", name: "Sacred Orbit", material: "Gold.", items: "3 left." },
  { slug: "wild-relic", name: "Wild Relic", material: "Gold. Diamonds.", items: "3 left." },
];

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/metal-piece";

export const assets = {
  ringHero: `${STORAGE_BASE}/ring-hero.webp`,
  hand: `${STORAGE_BASE}/hand.webp`,
  ringGold: (slug: string) => `${STORAGE_BASE}/${slug}-gold.webp`,
};
