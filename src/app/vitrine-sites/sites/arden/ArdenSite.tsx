"use client";

import { useEffect } from "react";
import { DM_Sans, Poppins } from "next/font/google";
import "./arden.css";
import { Building } from "./Building";
import { Faq } from "./Faq";
import { Header } from "./Header";
import { HeroScene } from "./HeroScene";
import { Residences } from "./Residences";
import { startSite } from "./site";

const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-sans" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500"], variable: "--font-poppins" });

// Pagina montada de verdade a partir do template "arden" do UberDesigner, com
// a licao aprendida do /demo/[slug]: nada aqui aponta pro dominio deles, nem
// o prompt, nem os arquivos — ver src/lib/data/vitrine.ts e vitrine_prompts.
export function ArdenSite() {
  useEffect(() => startSite(), []);
  return (
    <div className={`arden-root js ${dmSans.variable} ${poppins.variable}`}>
      <HeroScene />
      <div className="content">
        <Header variant="content" />
        <Residences />
        <Building />
        <Faq />
      </div>
    </div>
  );
}
