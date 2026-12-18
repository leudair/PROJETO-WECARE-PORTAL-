import { ArdenSite } from "./sites/arden/ArdenSite";
import { ChestProSite } from "./sites/chest-pro/ChestProSite";
import { CrystalAgencySite } from "./sites/crystal-agency/CrystalAgencySite";
import { DarkroomPortfolioSite } from "./sites/darkroom-portfolio/DarkroomPortfolioSite";
import { DriftSchoolSite } from "./sites/drift-school/DriftSchoolSite";
import { ElevationSite } from "./sites/elevation-240/ElevationSite";
import { EmilOstrevSite } from "./sites/emil-ostrev/EmilOstrevSite";
import { FiorindaSite } from "./sites/fiorinda/FiorindaSite";
import { FleurZeroSite } from "./sites/fleur-zero/FleurZeroSite";
import { HardAgateSite } from "./sites/hard-agate/HardAgateSite";
import { KernelCodeSite } from "./sites/kernel-code/KernelCodeSite";
import { KitefoldSite } from "./sites/kitefold/KitefoldSite";
import { KnowSugarSite } from "./sites/knowsugar/KnowSugarSite";
import { LacrimaForestaSite } from "./sites/lacrima-foresta/LacrimaForestaSite";
import { LamplitSite } from "./sites/lamplit/LamplitSite";
import { MaraVellinSite } from "./sites/mara-vellin/MaraVellinSite";
import { MeluneSite } from "./sites/melune/MeluneSite";
import { MersoieSite } from "./sites/mersoie/MersoieSite";
import { MetalPieceSite } from "./sites/metal-piece/MetalPieceSite";
import { NoraValeSite } from "./sites/nora-vale/NoraValeSite";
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
  mersoie: () => <MersoieSite />,
  kitefold: () => <KitefoldSite />,
  "crystal-agency": () => <CrystalAgencySite />,
  lamplit: () => <LamplitSite />,
  "darkroom-portfolio": () => <DarkroomPortfolioSite />,
  "mara-vellin": () => <MaraVellinSite />,
  "emil-ostrev": () => <EmilOstrevSite />,
  "nora-vale": () => <NoraValeSite />,
};
