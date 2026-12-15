import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { assets, cases, footer, hero, poster, studio } from "./content";
import s from "./LamplitSite.module.css";

const interTight = Inter_Tight({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-head" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: "500", variable: "--font-mono" });

// Versao simplificada do template "lamplit": troca o livro 3D (paginas que
// viram numa mesa com abajur, video ao passar o mouse) por uma grade estatica
// com os 21 posteres reais dos trabalhos, mantendo nome do estudio e copy.
export function LamplitSite() {
  return (
    <div className={`${s.root} ${interTight.variable} ${inter.variable} ${mono.variable}`}>
      <header className={s.header}>
        {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
        <img src={assets.logo} alt={studio.name} className={s.logo} />
        <a className={s.cta} href={studio.contact}>
          {hero.cta}
        </a>
      </header>

      <section className={s.hero}>
        <h1 className={s.heroTitle}>{hero.title}</h1>
        <p className={s.heroText}>{hero.text}</p>
      </section>

      <main className={s.grid}>
        {cases.map((c, i) => (
          <article key={c.slug} className={s.card}>
            <div className={s.posterWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element -- poster real do trabalho, vindo do Storage */}
              <img src={poster(c.slug)} alt={c.title} className={s.poster} />
              <span className={s.cardIndex}>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className={s.cardInfo}>
              <h2 className={s.cardTitle}>{c.title}</h2>
              <span className={s.cardTag}>{c.tag}</span>
            </div>
          </article>
        ))}
      </main>

      <footer className={s.footer}>
        <span>{footer.note}</span>
        <span>{footer.thanks}</span>
      </footer>
    </div>
  );
}
