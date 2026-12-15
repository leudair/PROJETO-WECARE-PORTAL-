import { Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { chapters, site } from "./content";
import s from "./FleurZeroSite.module.css";

const instrument = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });

// Versao simplificada do template "fleur-zero" do UberDesigner: mantem o
// texto de cada capitulo (flor, material, notas do perfume), sem a cena 3D
// em three.js nem as transicoes de coluna/gestos do prompt original.
export function FleurZeroSite() {
  return (
    <div className={`${s.root} ${instrument.variable}`}>
      <header className={s.header}>
        <span className={s.wordmark}>{site.brand}</span>
        <span className={s.tagline}>{site.tagline}</span>
      </header>

      <section className={s.intro}>
        <p>{site.intro}</p>
      </section>

      <main className={s.chapters}>
        {chapters.map((chapter) => (
          <section key={chapter.number} className={s.chapter} style={{ "--accent": chapter.accent } as CSSProperties}>
            <div className={s.chapterInner}>
              <span className={s.number}>{chapter.number}</span>
              <p className={s.kicker}>{chapter.kicker}</p>
              <h2 className={s.title}>{chapter.title}</h2>
              <p className={s.material}>{chapter.material}</p>
              <ul className={s.notes}>
                {chapter.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
              <p className={s.gesture}>{chapter.gesture}</p>
            </div>
          </section>
        ))}
      </main>

      <footer className={s.footer}>
        <p>{site.brand} — demonstração de site, não é uma perfumaria de verdade.</p>
      </footer>
    </div>
  );
}
