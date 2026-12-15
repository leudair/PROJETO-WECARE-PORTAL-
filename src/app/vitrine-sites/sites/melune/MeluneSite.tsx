import { aboutTitle, assets, BRAND, features, footer, heroLine, nav, sectionLabel, WORD } from "./content";
import { Rhythm } from "./Rhythm";
import s from "./MeluneSite.module.css";

// Versao simplificada do template "melune" do UberDesigner: mantem o texto,
// os aneis de ritmo (SVG) e a marca, sem a jornada pinada em WebGL (palpebras
// fechando, portal de luz) do prompt original.
export function MeluneSite() {
  return (
    <div className={s.root}>
      <header className={s.header}>
        <nav className={s.nav} aria-label="Navegação principal">
          {nav.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        {/* eslint-disable-next-line @next/next/no-img-element -- marca vetorial do template, vinda do Storage */}
        <img src={assets.mark} alt={`${BRAND} home`} className={s.mark} />
        <a href="#download" className={s.getApp}>
          Baixar {BRAND} ↗
        </a>
      </header>

      <section className={s.hero}>
        <h1 className={s.heroWord}>{WORD}</h1>
        <p className={s.heroLine}>{heroLine}</p>
      </section>

      <main id="app" className={s.main}>
        <div className={s.label}>{sectionLabel}</div>
        <Rhythm />
        <div className={s.grid}>
          <h2 className={s.title}>
            {aboutTitle[0]}
            <br />
            {aboutTitle[1]}
          </h2>
          <div className={s.features} id="features">
            {features.map((feature) => (
              <article key={feature.title}>
                <h3 className={s.featureTitle}>{feature.title}</h3>
                <p className={s.featureText}>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </main>

      <footer className={s.footer}>
        <div className={s.footerTop}>
          <p>
            {footer.left[0]}
            <br />
            {footer.left[1]}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- marca vetorial do template, vinda do Storage */}
          <img src={assets.mark} alt={BRAND} className={s.mark} />
          <p className={s.footerEnd}>
            {footer.right[0]}
            <br />
            {footer.right[1]}
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- marca vetorial do template, vinda do Storage */}
        <img src={assets.wordmark} alt={WORD} className={s.wordmark} />
        <p className={s.disclosure}>{BRAND} — demonstração de site, não é um app de verdade.</p>
      </footer>
      <div id="download" />
    </div>
  );
}
