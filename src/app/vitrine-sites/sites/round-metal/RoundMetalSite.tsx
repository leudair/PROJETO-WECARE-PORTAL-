import { assets, gem, gold, modelCredit, nav, photoCaptions, site } from "./content";
import s from "./RoundMetalSite.module.css";

// Versao simplificada do template "round-metal" do UberDesigner: mantem o
// texto e as fotos do anel, sem o filme 3D scroll-scrubado (fly-through,
// troca foto/modelo, diamante se soltando) do prompt original.
export function RoundMetalSite() {
  return (
    <div className={s.root}>
      <header className={s.header}>
        <div className={s.headerRow}>
          {/* eslint-disable-next-line @next/next/no-img-element -- logo vetorial do template, vinda do Storage */}
          <img src={assets.logo} alt={site.brand} className={s.logo} />
          <nav className={s.nav} aria-label="Navegação principal">
            {nav.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
          <a href="#colecao" className={s.cart}>
            Carrinho (0)
          </a>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element -- fundo do template, vinda do Storage */}
          <img src={assets.heroBg} alt="" className={s.heroBg} aria-hidden />
          <div className={s.heroContent}>
            <p className={s.heroText}>{site.hero}</p>
            <a href="#colecao" className={s.cta}>
              Ver coleção
            </a>
          </div>
          <h1 className={s.title}>
            <span>{site.titleLeft}</span> <span className={s.titleGold}>{site.titleRight}</span>
          </h1>
        </section>

        <section id="colecao" className={s.gallery}>
          <div className={s.photos}>
            {([1, 2, 3] as const).map((n, i) => {
              const photo = assets.photo(n);
              return (
                <figure key={n} className={s.photo}>
                  <div className={s.photoStack}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
                    <img src={photo.bg} alt="" aria-hidden className={s.photoLayer} />
                    {/* eslint-disable-next-line @next/next/no-img-element -- foto do template, vinda do Storage */}
                    <img src={photo.ring} alt={photoCaptions[i]} className={s.photoLayer} />
                  </div>
                  <figcaption className={s.caption}>{photoCaptions[i]}</figcaption>
                </figure>
              );
            })}
          </div>

          <h2 className={s.giant}>
            Pure <span className={s.titleGold}>Gold</span>
          </h2>
          <p className={s.para}>{gold.para}</p>

          <div className={s.metaRow}>
            <div className={s.meta}>
              <span className={s.metaIndex}>{gold.stone.index}</span>
              <h3>{gold.stone.label}</h3>
              <p>{gold.stone.text}</p>
            </div>
            <div className={s.meta}>
              <span className={s.metaIndex}>{gold.wings.index}</span>
              <h3>{gold.wings.label}</h3>
              <p>{gold.wings.text}</p>
            </div>
          </div>
        </section>

        <section id="sobre" className={s.gemSection}>
          <h2 className={s.giant}>
            Pure <span className={s.titleBlue}>Gem</span>
          </h2>
          <div className={s.gemCols}>
            <p>{gem.paraLeft}</p>
            <p>{gem.paraRight}</p>
          </div>
          <div className={s.meta}>
            <span className={s.metaIndex}>{gem.meta.index}</span>
            <h3>{gem.meta.label}</h3>
            <p>{gem.meta.text}</p>
          </div>
        </section>
      </main>

      <footer id="contato" className={s.footer}>
        <p>{site.brand} — demonstração de site, não é uma joalheria de verdade.</p>
        <p className={s.credit}>{modelCredit}</p>
      </footer>
    </div>
  );
}
