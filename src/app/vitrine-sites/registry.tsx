import { ArdenSite } from "./sites/arden/ArdenSite";
import { ChestProSite } from "./sites/chest-pro/ChestProSite";
import { DriftSchoolSite } from "./sites/drift-school/DriftSchoolSite";
import { ElevationSite } from "./sites/elevation-240/ElevationSite";
import { FiorindaSite } from "./sites/fiorinda/FiorindaSite";
import { FleurZeroSite } from "./sites/fleur-zero/FleurZeroSite";
import { HardAgateSite } from "./sites/hard-agate/HardAgateSite";
import { KernelCodeSite } from "./sites/kernel-code/KernelCodeSite";
import { KnowSugarSite } from "./sites/knowsugar/KnowSugarSite";
import { LacrimaForestaSite } from "./sites/lacrima-foresta/LacrimaForestaSite";
import { MeluneSite } from "./sites/melune/MeluneSite";
import { MetalPieceSite } from "./sites/metal-piece/MetalPieceSite";
import { RoundMetalSite } from "./sites/round-metal/RoundMetalSite";
import { YourpeelSite } from "./sites/yourpeel/YourpeelSite";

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
  "fleur-zero": () => <FleurZeroSite />,
  "lacrima-foresta": () => <LacrimaForestaSite />,
  knowsugar: () => <KnowSugarSite />,
  melune: () => <MeluneSite />,
  "chest-pro": () => <ChestProSite />,
  "kernel-code": () => <KernelCodeSite />,
  "drift-school": () => <DriftSchoolSite />,
  yourpeel: () => <YourpeelSite />,
};
