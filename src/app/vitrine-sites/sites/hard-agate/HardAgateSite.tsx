import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { assets, notes, site, story } from "./content";
import s from "./HardAgateSite.module.css";

const sans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-sans" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-serif" });

// Versao simplificada do template "hard-agate" do UberDesigner: mantem o
// texto e a foto do frasco, sem a explosao de pedra em canvas nem as
// animacoes de scroll (virada do frasco, queda, spray) do prompt original.
export function HardAgateSite() {
  return (
    <div className={`${s.root} ${sans.variable} ${serif.variable}`}>
      <header className={s.header}>
        <div className={s.headerRow}>
          {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
          <img src={assets.logo} alt={site.brand} className={s.logo} />
          <nav className={s.nav} aria-label="Navegação principal">
            <a href="#perfume">O Perfume</a>
            <a href="#notas">Notas</a>
            <a href="#historia">História</a>
          </nav>
        </div>
      </header>

      <main>
        <section id="perfume" className={s.hero}>
          <p className={s.intro}>{site.intro}</p>
          <div className={s.heroGrid}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
            <img src={assets.bottle} alt="Frasco Hard Agate inclinado" className={s.bottle} />
            <div>
              <h1 className={`${s.headline} ${s.heroHeadline}`}>
                <span className={s.sans}>{site.headlineSans}</span>
                <span className={s.serif}>{site.headlineSerif}</span>
              </h1>
              <p className={s.lead}>{site.lead}</p>
              <a href="#notas" className={s.cta}>
                Descobrir o perfume
              </a>
            </div>
          </div>
        </section>

        <section id="historia" className={s.story}>
          <h2 className={s.headline}>
            <span className={s.sans}>{story.headlineSans1}</span> <span className={s.serif}>{story.headlineSerif1}</span>
            <br />
            <span className={s.sans}>{story.headlineSans2}</span>
            <br />
            <span className={s.sans}>{story.headlineSans3}</span>
          </h2>
          <p className={s.accent}>
            {story.accent}
            <span className={s.serif}>{story.accentHighlight}</span>
          </p>
          <p className={s.paragraph}>{story.paragraph}</p>
        </section>

        <section id="notas" className={s.notes}>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
          <img src={assets.rock} alt="" aria-hidden className={s.rockBg} />
          <div className={s.notesColumn}>
            <h2 className={s.headline}>
              <span className={s.sans}>{notes.headlineSans}</span>
              <br />
              <span className={s.serif}>{notes.headlineSerif}</span>
            </h2>
            <p className={s.paragraph}>{notes.paragraph}</p>
            <p className={s.volume}>{notes.volume}</p>
          </div>
          <ul className={s.cards}>
            {notes.cards.map((card) => (
              <li key={card.title} className={s.card}>
                <p className={s.cardTitle}>{card.title}</p>
                <p className={s.cardItems}>
                  {card.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={s.footer}>
        <p>{site.brand} — demonstração de site, não é um perfume de verdade.</p>
      </footer>
    </div>
  );
}
