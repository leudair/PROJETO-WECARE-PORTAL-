import { EB_Garamond, Kalam, Oswald, Playfair_Display } from "next/font/google";
import { menu, site, specials, story, strip } from "./content";
import s from "./FiorindaSite.module.css";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700", "900"], style: ["normal", "italic"], variable: "--font-display" });
const garamond = EB_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-text" });
const oswald = Oswald({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-label" });
const kalam = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-hand" });

// Versao simplificada do template "fiorinda" do UberDesigner: mantem o texto,
// o cardapio e a identidade visual de jornal italiano, sem a animacao de
// pagina que vira em 3D nem o garcom/comanda interativos do prompt original.
export function FiorindaSite() {
  return (
    <div className={`${s.root} ${playfair.variable} ${garamond.variable} ${oswald.variable} ${kalam.variable}`}>
      <header className={s.masthead}>
        <p className={s.folio}>Edizione · Trastevere</p>
        <h1 className={s.paperName}>
          La Gazzetta <i>di</i> Fiorinda
        </h1>
        <p className={s.tagline}>{site.tagline}</p>
        <nav className={s.nav}>
          <a href="#cardapio">Il menù</a>
          <a href="#storia">La storia</a>
          <a href="#dove">Dove siamo</a>
          <a className={s.bookBtn} href={site.phoneHref}>
            Prenota
          </a>
        </nav>
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          <p className={s.label}>Buonasera, Roma</p>
          <h2>A trattoria that never changed its mind</h2>
          <p className={s.deck}>
            Six tables in {site.founded}, fourteen today, one copper pot the whole time. {site.street}, {site.quarter}.
          </p>
          <ul className={s.hours}>
            {site.hours.map((h) => (
              <li key={h.days} className={h.closed ? s.closed : undefined}>
                <span>{h.days}</span>
                <span>{h.time}</span>
              </li>
            ))}
          </ul>
        </div>
        <aside className={s.specials}>
          <p className={s.label}>Gli specials di oggi</p>
          <ul>
            {specials.map((d) => (
              <li key={d.name}>
                <div>
                  <p className={s.dishName}>{d.name}</p>
                  <p className={s.dishNote}>{d.note}</p>
                </div>
                <span className={s.price}>{d.price}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <ul className={s.strip}>
        {strip.map((x) => (
          <li key={x.label}>
            <p className={s.label}>{x.label}</p>
            <p>{x.text}</p>
          </li>
        ))}
      </ul>

      <section id="cardapio" className={s.menu}>
        <p className={s.label}>Il menù</p>
        <h2 className={s.sectionTitle}>Cosa si mangia</h2>
        <div className={s.categories}>
          {menu.map((cat) => (
            <details key={cat.title} className={s.category} open={cat.title === "Primi"}>
              <summary>
                <span>{cat.title}</span>
                <span className={s.subtitle}>{cat.subtitle}</span>
              </summary>
              <ul>
                {cat.dishes.map((d) => (
                  <li key={d.name}>
                    <div>
                      <p className={s.dishName}>
                        {d.name} {d.badge && <span className={s.badge}>{d.badge}</span>}
                      </p>
                      <p className={s.dishNote}>{d.note}</p>
                    </div>
                    <span className={s.price}>€{d.price}</span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>

      <section id="storia" className={s.story}>
        <p className={s.label}>{story.label}</p>
        <h2 className={s.sectionTitle}>{story.title}</h2>
        <p className={s.deck}>{story.deck}</p>
        <div className={s.storyCols}>
          <div className={s.storyText}>
            <p>
              <span className={s.drop} aria-hidden>
                F
              </span>
              {story.paragraphs[0].slice(1)}
            </p>
            {story.paragraphs.slice(1).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <blockquote className={s.quote}>“{story.quote}”</blockquote>
          </div>
          <aside className={s.recipe}>
            <p className={s.recipeHead}>{story.recipe.title}</p>
            <ul>
              {story.recipe.items.map(([qty, what]) => (
                <li key={what}>
                  <span>{qty}</span> {what}
                </li>
              ))}
            </ul>
            <p className={s.recipeNote}>{story.recipe.note}</p>
          </aside>
        </div>
        <dl className={s.numbers}>
          {story.numbers.map((x) => (
            <div key={x.n}>
              <dt>{x.n}</dt>
              <dd>{x.what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer id="dove" className={s.footer}>
        <div>
          <p className={s.label}>Dove siamo</p>
          <p className={s.addr}>
            {site.street}, {site.quarter}
            <br />
            {site.tram}
          </p>
          <a className={s.tel} href={site.phoneHref}>
            {site.phone}
          </a>
        </div>
        <p className={s.footNote}>{site.paper} · demonstração de site, não é um restaurante de verdade</p>
      </footer>
    </div>
  );
}
