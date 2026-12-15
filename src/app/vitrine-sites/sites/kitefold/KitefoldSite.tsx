import { Geist, Instrument_Serif } from "next/font/google";
import { assetUrl, final, footer, hero, nav, studio, works } from "./content";
import s from "./KitefoldSite.module.css";

const geist = Geist({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-geist" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-serif" });

// Versao simplificada do template "kitefold": mantem o texto e os posters
// reais dos trabalhos em grade estatica, sem a fita 3D em three.js nem o
// tecido com fisica de mola sob o cursor do prompt original.
export function KitefoldSite() {
  return (
    <div className={`${s.root} ${geist.variable} ${serif.variable}`}>
      <header className={s.header}>
        <span className={s.logo}>{studio}</span>
        <a href="#contato" className={s.talk}>
          {nav.talk}
        </a>
      </header>

      <main>
        <section className={s.hero}>
          <h1 className={s.heroLine}>
            {hero.line1.split(" ")[0]} <span className={s.serif}>{hero.line1.split(" ").slice(1).join(" ")}</span>
          </h1>
          <h1 className={s.heroLine}>
            {hero.line2.split(" ")[0]} <span className={s.serif}>{hero.line2.split(" ").slice(1).join(" ")}</span>
          </h1>
          <p className={s.heroSub}>{hero.sub}</p>
        </section>

        <section className={s.grid}>
          {works.map((work) => (
            <article key={work.slug} className={s.card}>
              {/* eslint-disable-next-line @next/next/no-img-element -- poster do template, vinda do Storage */}
              <img src={assetUrl(work.slug)} alt={work.title} className={s.cardImage} />
              <p className={s.cardTitle}>{work.title}</p>
              <p className={s.cardSummary}>{work.summary}</p>
            </article>
          ))}
        </section>

        <section id="contato" className={s.final}>
          <p className={s.crumb}>{final.crumb}</p>
          <h2 className={s.finalPhrase}>{final.phrase}</h2>
          <p className={s.finalLead}>{final.lead}</p>
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.footerNote}>{footer.note}</p>
        <div className={s.footerSocials}>
          <span>{footer.visit}</span>
          {footer.socials.map((social) => (
            <a key={social} href="#">
              {social}
            </a>
          ))}
        </div>
        <p className={s.copyright}>{studio} — demonstração de site, não é uma agência de verdade.</p>
      </footer>
    </div>
  );
}
