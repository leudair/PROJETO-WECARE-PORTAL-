import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { assets, pure, site } from "./content";
import s from "./LacrimaForestaSite.module.css";

const sans = Instrument_Sans({ subsets: ["latin"], weight: "400", variable: "--font-sans" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-serif" });

// Versao simplificada do template "lacrima-foresta" do UberDesigner: mantem o
// texto e as fotos reais (ceu, esfera de vidro, cards), sem a gota animada em
// canvas nem o zoom de scroll do prompt original.
export function LacrimaForestaSite() {
  return (
    <div className={`${s.root} ${sans.variable} ${serif.variable}`}>
      <header className={s.header}>
        {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
        <img src={assets.logo} alt={site.brand} className={s.logo} />
        <nav className={s.nav} aria-label="Navegação principal">
          <a href="#origem">Origem</a>
          <a href="#puro">Pureza</a>
          <a href="#ritual">Ritual</a>
        </nav>
        <a href="#puro" className={s.cta}>
          Catálogo
        </a>
      </header>

      <main>
        <section className={s.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
          <img src={assets.sky} alt="" aria-hidden className={s.sky} />
          <div className={s.sphereWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
            <img src={assets.sphere} alt="Esfera de vidro flutuante com musgo e flores" className={s.sphere} />
          </div>
          <div className={s.heroContent}>
            <h1 className={s.headline}>
              <span>
                {site.headline1} <span className={s.serif}>{site.headline1Serif}</span>
                {site.headline1Rest}
              </span>
              <span>{site.headline2}</span>
            </h1>
            <div className={s.heroCopy}>
              <p>{site.copy}</p>
              <div className={s.buttons}>
                <a href="#puro" className={s.btnPrimary}>
                  Comprar agora
                </a>
                <a href="#puro" className={s.btnSecondary}>
                  Saiba mais
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="puro" className={s.pure}>
          <div className={s.statement}>
            <p className={s.statementLine1}>{pure.statement}</p>
            <p>{pure.line2}</p>
            <p>{pure.line3}</p>
          </div>
          <ul className={s.cards}>
            {pure.cards.map((card) => (
              <li key={card.number} className={s.card}>
                <div className={s.cardText}>
                  <span>{card.number}</span>
                  <span>{card.label}</span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
                <img src={assets.card(card.photo)} alt="" aria-hidden className={s.cardPhoto} />
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={s.footer}>
        <p>{site.brand} — demonstração de site, não é um produto de verdade.</p>
      </footer>
    </div>
  );
}
