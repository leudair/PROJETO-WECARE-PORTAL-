import { ArdenSite } from "./sites/arden/ArdenSite";
import { ElevationSite } from "./sites/elevation-240/ElevationSite";
import { FiorindaSite } from "./sites/fiorinda/FiorindaSite";
import { HardAgateSite } from "./sites/hard-agate/HardAgateSite";
import { MetalPieceSite } from "./sites/metal-piece/MetalPieceSite";
import { RoundMetalSite } from "./sites/round-metal/RoundMetalSite";

// Cada modelo da Vitrine que a gente monta de verdade (fora do uberdesigner.ai)
// entra aqui, pelo slug do site_showcase. Quem nao esta aqui ainda continua
// no fluxo antigo (/demo/[slug], iframe do uberdesigner.ai).
export const VITRINE_SITES_REGISTRY: Record<string, () => React.ReactNode> = {
  "edificio-residencial": () => <ArdenSite />,
  "elevation-240": () => <ElevationSite />,
  fiorinda: () => <FiorindaSite />,
  "metal-piece": () => <MetalPieceSite />,
  "round-metal": () => <RoundMetalSite />,
  "hard-agate": () => <HardAgateSite />,
};
