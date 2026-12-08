import { ArdenSite } from "./sites/arden/ArdenSite";

// Cada modelo da Vitrine que a gente monta de verdade (fora do uberdesigner.ai)
// entra aqui, pelo slug do site_showcase. Quem nao esta aqui ainda continua
// no fluxo antigo (/demo/[slug], iframe do uberdesigner.ai).
export const VITRINE_SITES_REGISTRY: Record<string, () => React.ReactNode> = {
  "edificio-residencial": () => <ArdenSite />,
};
