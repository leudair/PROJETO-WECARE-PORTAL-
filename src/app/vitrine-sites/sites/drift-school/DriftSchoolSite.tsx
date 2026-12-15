import { Mona_Sans } from "next/font/google";
import { assets, basics, hero, instructors } from "./content";
import s from "./DriftSchoolSite.module.css";

const mona = Mona_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-mona" });

// Versao simplificada do template "drift-school": mantem o texto, as cores
// laranja/preto e as fotos reais do asfalto e dos instrutores, sem o canvas
// com os carros derrapando e a fumaça nem o scroll cinematografico do
// prompt original.
export function DriftSchoolSite() {
  return (
    <div className={`${s.root} ${mona.variable}`}>
      <header className={s.header}>
        {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
        <img src={assets.logo} alt="Tireskim" className={s.logo} />
        <div className={s.headerRight}>
          <span className={s.menuPill}>Ver menu</span>
          <span className={s.menuButton}>☰</span>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
          <img src={assets.asphalt} alt="" aria-hidden className={s.asphalt} />
          <div className={s.heroOverlay} />
          <p className={`${s.heroLabel} ${s.heroLabelLeft}`}>{hero.labelLeft}</p>
          <p className={`${s.heroLabel} ${s.heroLabelRight}`}>{hero.labelRight}</p>
          <div className={s.heroBottom}>
            <p className={s.lead}>{hero.lead}</p>
            <a href="#instrutores" className={s.cta}>
              {hero.cta}
            </a>
            <h1 className={s.mega}>{hero.mega}</h1>
          </div>
        </section>

        <section id="instrutores" className={s.instructors}>
          {instructors.map((person, i) => (
            <div key={person.name} className={s.instructor}>
              {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
              <img src={assets[i === 0 ? "seanCar" : "alexCar"]} alt="" aria-hidden className={s.instructorBg} />
              <div className={s.instructorOverlay} />
              <div className={s.instructorCopy}>
                <h2 className={s.instructorName}>{person.name}</h2>
                <div className={s.instructorDetails}>
                  <p className={s.role}>{person.role}</p>
                  <p className={s.bio}>{person.bio}</p>
                </div>
              </div>
              <article className={s.card}>
                <div className={s.cardHead}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
                  <img src={assets[i === 0 ? "sean" : "alex"]} alt={person.name} className={s.avatar} />
                  <div>
                    <p className={s.cardNumber}>{person.number}</p>
                    <p className={s.cardCar}>{person.car}</p>
                  </div>
                </div>
                <ul className={s.stats}>
                  {person.stats.map((stat) => (
                    <li key={stat}>
                      <span className={s.star}>✳</span>
                      {stat}
                    </li>
                  ))}
                </ul>
                <a href="#" className={s.cardButton}>
                  {person.button}
                </a>
              </article>
            </div>
          ))}
        </section>

        <section className={s.basics}>
          <div className={s.arc1} />
          <div className={s.arc2} />
          {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
          <img src={assets.car} alt="" aria-hidden className={s.laneCar} />
          <h2 className={`${s.basicsHeadline} ${s.basicsHeadlineA}`}>{basics.headlineA}</h2>
          <h2 className={`${s.basicsHeadline} ${s.basicsHeadlineB}`}>{basics.headlineB}</h2>
          <div className={s.basicsColumn}>
            <p className={s.basicsLead}>{basics.lead}</p>
            <ul className={s.steps}>
              {basics.steps.map((step) => (
                <li key={step}>
                  <span className={s.star}>✳</span>
                  {step}
                </li>
              ))}
            </ul>
            <a href="#" className={s.cta}>
              {basics.cta}
            </a>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Tireskim — demonstração de site, não é uma escola de verdade.</p>
      </footer>
    </div>
  );
}
