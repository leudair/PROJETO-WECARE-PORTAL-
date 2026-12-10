// Tudo baixado uma vez do servidor do UberDesigner (so a Vercel acessa, nao o
// sandbox do agente) e guardado no nosso Storage — ver
// src/app/api/admin/vitrine/sync-assets/route.ts. Depois disso o site nunca
// mais fala com uberdesigner.ai.
export const ASSETS = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/elevation-240";

export type ImageSource = {
  avif: string;
  webp: string;
  src: string;
  width: number;
  height: number;
  alt: string;
};

const WIDTHS = [1440, 2560] as const;

function source(name: string, width: number, height: number, alt: string): ImageSource {
  const set = (ext: string) => WIDTHS.map((w) => `${ASSETS}/img/${name}-${w}.${ext} ${Math.min(w, width)}w`).join(", ");
  return { avif: set("avif"), webp: set("webp"), src: `${ASSETS}/img/${name}-2560.webp`, width, height, alt };
}

export const images = {
  hero: source(
    "hero-outpaint",
    2304,
    1716,
    "Houses of Elevation 240 on a misty slope above the river, with winding footpaths",
  ),
  street: source(
    "infrastructure-street",
    2560,
    1600,
    "A street of the first phase: stone-and-wood houses, a pavement and a meadow of tall grass",
  ),
  courtyard: source("human-friendly-aerial", 2752, 1536, "Aerial view of the playground in the courtyard between the houses"),
  interior: source(
    "interior-living-room",
    2688,
    1520,
    "Double-height living room with a fireplace and floor-to-ceiling glass facing the river",
  ),
  house: source(
    "house-render",
    2688,
    1520,
    "The house: a simple gabled volume of stone and wood with a large window framed in red",
  ),
};

export const svg = {
  logoAccent: `${ASSETS}/svg/logo-mark.svg`,
  logoWhite: `${ASSETS}/svg/logo-mark-white.svg`,
  logoDark: `${ASSETS}/svg/logo-mark-dark.svg`,
  ctaDivider: `${ASSETS}/svg/hero-cta-divider.svg`,
};
