import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { assets, cards, site } from "./content";
import s from "./NoraValeSite.module.css";

const archivo = Archivo({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-archivo" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

// Versao simplificada do template "nora-vale": mantem a foto real da artista,
// o manifesto e as 12 fotos reais do rolo com legendas, sem o pincel de
// fluido em WebGL2 que "revela" a imagem e a sequencia de 121 quadros do prompt original.
export function NoraValeSite() {
  return (
    <div className={`${s.root} ${archivo.variable} ${mono.variable}`}>
      <header className={s.header}>
        <span className={s.logo}>{site.name}</span>
        <nav className={s.nav}>
          {site.nav.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className={s.cta} href="#rolo">
          {site.cta}
        </a>
      </header>

      <section className={s.hero}>
        {/* eslint-disable-next-line @next/next/no-img-element -- still real do video do template, vinda do Storage */}
        <img src={assets.heroPoster} alt={site.name} className={s.heroImg} />
        <p className={s.manifesto}>{site.manifesto}</p>
      </section>

      <main id="rolo" className={s.grid}>
        {cards.map((card) => (
          <figure key={card.n} className={s.card}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto real do template, vinda do Storage */}
            <img src={card.url} alt={card.caption} className={s.photo} />
            <figcaption>
              <span className={s.index}>{card.n}</span>
              <span>{card.caption}</span>
            </figcaption>
          </figure>
        ))}
      </main>

      <section className={s.info}>
        <div>
          <span className={s.infoTitle}>Serviços</span>
          <ul>
            {site.services.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <span className={s.infoTitle}>Ofício</span>
          <ul>
            {site.craft.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <a className={s.cta2} href="#">
          {site.cta2}
        </a>
      </section>

      <footer className={s.footer}>
        <span>
          {site.bar.title} · {site.bar.place}
        </span>
        <span>
          {site.rights[0]} {site.rights[1]}
        </span>
      </footer>
    </div>
  );
}
