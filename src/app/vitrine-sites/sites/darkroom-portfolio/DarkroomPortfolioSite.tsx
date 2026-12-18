import { Plus_Jakarta_Sans } from "next/font/google";
import { projects, site } from "./content";
import s from "./DarkroomPortfolioSite.module.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-jakarta" });

// Versao simplificada do template "darkroom-portfolio": mantem o texto real
// dos 8 projetos em cartoes estaticos, sem a camara escura em three.js (lupa,
// bandeja de revelacao, video tocando em cada print) do prompt original.
export function DarkroomPortfolioSite() {
  return (
    <div className={`${s.root} ${jakarta.variable}`}>
      <header className={s.header}>
        <span className={s.mark}>orvane</span>
        <nav className={s.nav}>
          <span>{site.nav.work}</span>
          <span>{site.nav.about}</span>
          <span>{site.nav.process}</span>
          <span>{site.nav.journal}</span>
        </nav>
        <a href="#contato" className={s.cta}>
          {site.cta}
        </a>
      </header>

      <section className={s.hero}>
        <p className={s.hello}>{site.hello}</p>
        <h1 className={s.role}>
          Interface
          <br />
          Designer
        </h1>
        <p className={s.lead}>{site.lead}</p>
      </section>

      <main id="contato" className={s.grid}>
        {projects.map((p, i) => (
          <article key={p.id} className={s.card}>
            <span className={s.index}>{String(i + 1).padStart(2, "0")}</span>
            <span className={s.tags}>{p.tags}</span>
            <h2 className={s.title}>{p.title}</h2>
            <p className={s.desc}>
              {p.description.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </article>
        ))}
      </main>

      <footer className={s.footer}>
        <span>{site.name} — demonstração de site, não é uma designer de verdade.</span>
      </footer>
    </div>
  );
}
