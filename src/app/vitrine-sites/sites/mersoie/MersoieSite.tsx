import { Instrument_Serif, Geist } from "next/font/google";
import { brand, copy, scarves } from "./content";
import s from "./MersoieSite.module.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-serif" });
const geist = Geist({ subsets: ["latin"], weight: "400", variable: "--font-geist" });

// Versao simplificada do template "mersoie": mantem o texto e a paleta de
// cada lenco (em swatches de cor, ja que o original nao tem nenhuma foto —
// tudo e gerado por codigo), sem a cena em three.js com a agua e o tecido
// simulado em fisica do prompt original.
export function MersoieSite() {
  return (
    <div className={`${s.root} ${serif.variable} ${geist.variable}`}>
      <header className={s.header}>
        <span className={s.logo}>{brand}</span>
        <nav className={s.nav} aria-label="Navegação principal">
          {copy.menu.map((item) => (
            <a key={item} href="#">
              {item}
            </a>
          ))}
        </nav>
      </header>

      <main>
        <section className={s.hero}>
          <p className={s.heroLabel}>Carrés de Soie</p>
          <h1 className={s.heroTitle}>Lenços de seda sobre a água</h1>
        </section>

        <section className={s.grid}>
          {scarves.map((scarf, i) => (
            <article key={scarf.name} className={s.card}>
              <div
                className={s.swatch}
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${scarf.pal.a}, ${scarf.pal.bg} 60%), linear-gradient(135deg, ${scarf.pal.band}, transparent)`,
                }}
              >
                <span className={s.swatchNumber}>0{i + 1}</span>
              </div>
              <div className={s.cardBody}>
                <h2 className={s.name}>{scarf.name}</h2>
                <p className={s.sub}>{scarf.sub}</p>
                <p className={s.desc}>{scarf.desc}</p>
                <dl className={s.details}>
                  <div>
                    <dt>Tamanho</dt>
                    <dd>{copy.size}</dd>
                  </div>
                  <div>
                    <dt>Material</dt>
                    <dd>{copy.materials}</dd>
                  </div>
                  <div>
                    <dt>Disponível</dt>
                    <dd>{scarf.n} peças</dd>
                  </div>
                </dl>
                <a href="#" className={s.cta}>
                  {copy.cta}
                </a>
              </div>
            </article>
          ))}
        </section>
      </main>

      <footer className={s.footer}>
        <p>{brand} — demonstração de site, não é uma loja de verdade.</p>
      </footer>
    </div>
  );
}
