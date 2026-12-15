import { Archivo_Black, Instrument_Sans } from "next/font/google";
import { assets, collection, philosophy, rings, site } from "./content";
import s from "./MetalPieceSite.module.css";

const archivo = Archivo_Black({ subsets: ["latin"], weight: "400", variable: "--font-title" });
const instrument = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-text" });

// Versao simplificada do template "metal-piece" do UberDesigner: mantem o
// texto, as fotos das peças e a identidade visual preta/dourada, sem o
// titulo cinetico em WebGL, o anel 3D nem o carrossel animado do prompt original.
export function MetalPieceSite() {
  return (
    <div className={`${s.root} ${archivo.variable} ${instrument.variable}`}>
      <header className={s.header}>
        <div className={s.headerRow}>
          <span className={s.logo}>{site.brand}</span>
          <nav className={s.nav} aria-label="Navegação principal">
            <a href="#colecao">Coleção</a>
            <a href="#filosofia">Filosofia</a>
          </nav>
          <a href="#colecao" className={s.pillWhite}>
            Encontrar uma loja
          </a>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.glow} aria-hidden />
          <p className={s.byline}>{site.author}</p>
          <h1 className={s.title}>
            <span>{site.titleLine1}</span>
            <span>{site.titleLine2}</span>
          </h1>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto do template vinda do Storage */}
          <img src={assets.ringHero} alt="Anel de ouro com relevo floral" className={s.ring} />
          <div className={s.heroFoot}>
            <p className={s.lead}>{site.lead}</p>
            <a href="#colecao" className={s.pillWhite}>
              Escolher a sua
            </a>
          </div>
        </section>

        <section id="filosofia" className={s.philosophy}>
          <div className={s.handWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto do template vinda do Storage */}
            <img src={assets.hand} alt="Mão de pedra escura usando um anel de ouro" className={s.hand} />
          </div>
          <div className={s.philoText}>
            <div className={s.philoIntro}>
              <h2>{philosophy.heading}</h2>
              <p className={s.muted}>{philosophy.sub}</p>
            </div>
            <p className={s.statement}>{philosophy.statement}</p>
            <div className={s.note}>
              <p>{philosophy.note}</p>
              <a href="#colecao" className={s.pillBronze}>
                Conhecer a história
              </a>
            </div>
          </div>
        </section>

        <section id="colecao" className={s.collection}>
          <div className={s.collHeading}>
            <h2>{collection.heading}</h2>
            <p className={s.muted}>{collection.lead}</p>
          </div>
          <div className={s.points}>
            {collection.points.map((p) => (
              <div key={p.title}>
                <h3>{p.title}</h3>
                <p className={s.muted}>{p.text}</p>
              </div>
            ))}
          </div>
          <div className={s.grid}>
            {rings.map((r) => (
              <article key={r.slug} className={s.card}>
                {/* eslint-disable-next-line @next/next/no-img-element -- foto do template vinda do Storage */}
                <img src={assets.ringGold(r.slug)} alt={r.name} className={s.cardImg} />
                <h3>{r.name}</h3>
                <p className={s.muted}>
                  Material: {r.material}
                  <br />
                  Itens: {r.items}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>{site.brand} — demonstração de site, não é uma joalheria de verdade.</p>
      </footer>
    </div>
  );
}
