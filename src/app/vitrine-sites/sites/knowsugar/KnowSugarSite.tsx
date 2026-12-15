import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { assets, insights, site } from "./content";
import s from "./KnowSugarSite.module.css";

const sans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-serif" });

// Versao simplificada do template "knowsugar" do UberDesigner: mantem o
// texto e as fotos do cubo/figura, sem o estouro de graos em WebGL nem o
// scroll pinado do prompt original.
export function KnowSugarSite() {
  return (
    <div className={`${s.root} ${sans.variable} ${serif.variable}`}>
      <header className={s.header}>
        {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
        <img src={assets.logo} alt={site.brand} className={s.logo} />
        <a href="#numeros" className={s.ctaHeader}>
          Fazer teste de risco
        </a>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.cubeWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
            <img src={assets.cube} alt="Cubo de açúcar brilhando" className={s.cube} />
          </div>
          <div className={s.heroCopy}>
            <p className={s.lead}>
              {site.lead1a}
              <strong>{site.lead1Strong}</strong>
              {site.lead1b}
              <br />
              <br />
              {site.lead1c}
            </p>
            <p className={s.lead}>{site.lead2}</p>
          </div>
          <div className={s.heroBottom}>
            <h1 className={s.headline}>
              <span className={s.sans}>{site.headlineSans}</span>
              <span className={s.serif}>{site.headlineSerif}</span>
            </h1>
            <div className={s.buttons}>
              <a href="#numeros" className={s.btnPrimary}>
                {site.cta1}
              </a>
              <a href="#numeros" className={s.btnSecondary}>
                {site.cta2}
              </a>
            </div>
          </div>
        </section>

        <section id="numeros" className={s.insights}>
          <div className={s.insightsTop}>
            <h2 className={s.headline}>
              <span className={s.sans}>{insights.headlineSans}</span>
              <span className={s.serif}>{insights.headlineSerif}</span>
            </h2>
            <p className={s.note}>{insights.note}</p>
          </div>
          <div className={s.figureWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
            <img src={assets.figure} alt="Figura humana feita de grãos de açúcar" className={s.figure} />
          </div>
          <ul className={s.cards}>
            {insights.cards.map((card) => (
              <li key={card.number} className={s.card}>
                <div className={s.cardTop}>
                  <span className={s.cardIcon} aria-hidden />
                  <span className={s.cardNumber}>{card.number}</span>
                </div>
                <hr className={s.cardRule} />
                <h3 className={s.cardTitle}>{card.title}</h3>
                <p className={s.cardSubtitle}>{card.subtitle}</p>
                <p className={s.cardText}>{card.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={s.footer}>
        <p>{site.brand} — demonstração de site, não é um produto de saúde de verdade.</p>
      </footer>
    </div>
  );
}
