import { DM_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { assets, coaches, hero, manifesto } from "./content";
import s from "./ChestProSite.module.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-sans" });
const mono = DM_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono" });

// Versao simplificada do template "chest-pro": mantem o texto, as cores e a
// foto do cavalo parado (sem o canvas com glitch RGB nem o GSAP de scroll
// do prompt original).
export function ChestProSite() {
  return (
    <div className={`${s.root} ${sans.variable} ${mono.variable}`}>
      <header className={s.header}>
        {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
        <img src={assets.logo} alt="Chest.Pro" className={s.logo} />
        <span className={s.menu}>Menu</span>
      </header>

      <main>
        <section id="top" className={s.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
          <img src={assets.knight} alt="" aria-hidden className={s.knight} />
          <div className={s.heroFrame}>
            <p className={s.label}>{hero.label}</p>
            <p className={s.note}>
              {hero.note.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <h1 className={s.headline}>
              <span className={s.red}>{hero.headline[0]}</span>
              <span>{hero.headline[1]}</span>
              <span>{hero.headline[2]}</span>
            </h1>
            <div className={s.action}>
              <p className={s.lead}>{hero.lead}</p>
              <a href="#coaches" className={s.cta}>
                {hero.cta}
              </a>
            </div>
            <div className={s.bottomBar}>
              <div className={s.facts}>
                {hero.facts.map((fact) => (
                  <span key={fact}>{fact}</span>
                ))}
              </div>
              <a href="#manifesto" className={s.scrollLink}>
                Rolar ↓
              </a>
            </div>
          </div>
        </section>

        <section id="manifesto" className={s.manifesto}>
          <p className={s.label}>{manifesto.label}</p>
          <p className={s.manifestoText}>
            {manifesto.lines.map((line, i) => (
              <span key={line}>
                {line}
                {i === 0 ? " ♞ " : i === 1 ? " ♛ " : i === 2 ? " ♚ " : " ♜"}
              </span>
            ))}
          </p>
          <div className={s.stats}>
            {manifesto.stats.map((stat) => (
              <div key={stat.label} className={s.stat}>
                <p className={s.statValue}>{stat.value}</p>
                <p className={s.statLabel}>{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="coaches" className={s.coaches}>
          <p className={s.label}>{coaches.label}</p>
          <h2 className={s.coachesHeading}>
            {coaches.heading.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <ul className={s.cards}>
            {coaches.list.map((coach) => (
              <li key={coach.name} className={s.card}>
                {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
                <img src={assets[coach.photo]} alt={coach.name} className={s.cardPhoto} />
                <p className={s.cardName}>{coach.name}</p>
                <p className={s.cardTitle}>{coach.title}</p>
                <p className={s.cardBullets}>
                  {coach.bullets.map((bullet) => (
                    <span key={bullet}>— {bullet}</span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Chest.Pro — demonstração de site, não é uma academia de verdade.</p>
      </footer>
    </div>
  );
}
