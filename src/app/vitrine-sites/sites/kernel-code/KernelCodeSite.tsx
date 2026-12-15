import { Geist, Geist_Pixel, Inter } from "next/font/google";
import { assets, hero, nav, screen1, screen2, screen3 } from "./content";
import s from "./KernelCodeSite.module.css";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-inter" });
const geist = Geist({ subsets: ["latin"], weight: "400", variable: "--font-geist" });
const geistPixel = Geist_Pixel({ subsets: ["latin"], weight: "400", variable: "--font-geist-pixel" });

// Versao simplificada do template "kernel-code": mantem o texto, as cores do
// ceu e as dunas, e a marca <K> parada (sem o three.js com o vidro
// refratando, nem o campo de particulas em WebGL do prompt original).
export function KernelCodeSite() {
  return (
    <div className={`${s.root} ${inter.variable} ${geist.variable} ${geistPixel.variable}`}>
      <header className={s.header}>
        <a href="#" className={s.logo}>
          <span className={s.logoKernel}>{nav.logoKernel}</span>
          <span className={s.logoCode}>{nav.logoCode}</span>
        </a>
        <nav className={s.navLinks} aria-label="Navegação principal">
          {nav.links.map((link) => (
            <a key={link} href="#">
              {link}
            </a>
          ))}
        </nav>
        <a href="#curriculo" className={s.navCta}>
          {nav.cta}
        </a>
      </header>

      <main>
        <section className={s.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
          <img src={assets.dunes} alt="" aria-hidden className={s.dunes} />
          {/* eslint-disable-next-line @next/next/no-img-element -- marca do template, vinda do Storage */}
          <img src={assets.kMark} alt="KernelCode" className={s.kMark} />
          <div className={s.heroCopy}>
            <h1 className={s.heroHeadline}>
              <span>{hero.headline[0]}</span>
              <span>{hero.headline[1]}</span>
            </h1>
            <div className={s.heroAction}>
              <p>{hero.paragraph}</p>
              <a href="#curriculo" className={s.button}>
                <span className={s.badge}>↗</span>
                <span className={s.buttonLabel}>{hero.cta}</span>
              </a>
            </div>
          </div>
        </section>

        <section id="curriculo" className={s.story}>
          <div className={s.storyScreen}>
            <h2 className={s.headline}>{screen1.headline}</h2>
            <p className={s.paragraph}>{screen1.paragraph}</p>
          </div>

          <div className={`${s.storyScreen} ${s.storyScreenRight}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- arte ascii do template, vinda do Storage */}
            <img src={assets.hands} alt="Mãos digitando, em arte ASCII" className={s.hands} />
            <h2 className={`${s.headline} ${s.headlinePixel}`}>{screen2.headline}</h2>
            <p className={s.paragraph}>{screen2.paragraph}</p>
          </div>

          <div className={s.storyScreen}>
            <h2 className={s.headline}>
              {screen3.headlinePrefix}
              <span className={s.headlinePixel}>{screen3.headlineAccent}</span>
              {screen3.headlineSuffix}
            </h2>
            <ol className={s.cards}>
              {screen3.cards.map((card) => (
                <li key={card.number} className={s.card}>
                  <p className={s.cardNumber}>{card.number}</p>
                  <p className={s.cardTitle}>{card.title}</p>
                  <p className={s.cardText}>{card.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>KernelCode — demonstração de site, não é uma escola de verdade.</p>
      </footer>
    </div>
  );
}
