import { Inter } from "next/font/google";
import { brand, craft, hero } from "./content";
import s from "./YourpeelSite.module.css";

const inter = Inter({ subsets: ["latin"], weight: ["300", "500", "700"], variable: "--font-inter" });

// Versao simplificada do template "yourpeel": mantem o texto e a paleta
// lima/bone/preto da marca de streetwear, sem a camiseta em three.js que
// anda sozinha nem a simulacao de tecido (Verlet cloth) que descasca a
// pagina no scroll do prompt original.
export function YourpeelSite() {
  return (
    <div className={`${s.root} ${inter.variable}`}>
      <header className={s.header}>
        <span className={s.markerTab} aria-hidden />
        <a href="#" className={s.wordmark}>
          <span className={s.wordmarkYour}>Your*</span>
          <span className={s.wordmarkPeel}>peel</span>
        </a>
        <span className={s.menuIcon} aria-hidden>
          ≡
        </span>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.heroLeft}>
            <div>
              <p className={s.collection}>{hero.collection[0]}</p>
              <p className={s.collection}>{hero.collection[1]}</p>
            </div>
            <span className={s.asterisk} aria-hidden>
              ✳
            </span>
            <div className={s.specs}>
              {hero.specs.map((pair) => (
                <p key={pair[0]} className={s.specLine}>
                  {pair[0]} <span className={s.slash}>\\\\\\\\\\</span> {pair[1]}
                </p>
              ))}
            </div>
          </div>
          <div className={s.heroRight}>
            <p className={s.product}>
              {hero.product[0]}
              <br />
              {hero.product[1]}
            </p>
            <div className={s.notes}>
              {hero.notes.map((note, i) => (
                <p key={i} className={s.note}>
                  {note.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
              ))}
            </div>
            <h1 className={s.title}>
              <span>{hero.title[0]}</span>
              <span>{hero.title[1]}</span>
            </h1>
            <p className={s.body}>
              {hero.body.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </div>
          <div className={s.block}>
            <span className={s.squiggle} aria-hidden>
              〜〜〜
            </span>
            {hero.block.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </section>

        <section id="collection" className={s.craft}>
          <p className={s.craftLabel}>{craft.label}</p>
          <div className={s.craftTapes}>
            <p className={`${s.craftTitle} ${s.tapeA}`}>{craft.titleA}</p>
            <p className={`${s.craftTitle} ${s.tapeB}`}>{craft.titleB}</p>
          </div>
          <span className={s.asteriskSmall} aria-hidden>
            ✳
          </span>
          <p className={s.craftNote}>
            {craft.note.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <a href="#" className={s.craftButton}>
            {craft.button} →
          </a>
          <div className={s.footRow}>
            {craft.foot.map((pair) => (
              <p key={pair[0]} className={s.specLine}>
                {pair[0]} <span className={s.slash}>\\\\\\\\\\</span> {pair[1]}
              </p>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>{brand.name} — demonstração de site, não é uma loja de verdade.</p>
      </footer>
    </div>
  );
}
