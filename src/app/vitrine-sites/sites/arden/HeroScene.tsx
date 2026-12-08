import { DETAILS, HERO } from "./content";
import { Header } from "./Header";

function Stat({ label, value, size, className }: { label: string; value: string; size: "md" | "xl"; className?: string }) {
  return (
    <div className={className ? `stat ${className}` : "stat"}>
      <dt className="label label--plain">{label}</dt>
      <dd className={`stat__value stat__value--${size}`}>
        <span className="mask">
          <span>{value}</span>
        </span>
      </dd>
    </div>
  );
}

export function HeroScene() {
  return (
    <div className="hero-scene" data-hero-scene="">
      <div className="hero-pin" data-hero-pin="">
        <section className="hero" data-hero="" aria-label={HERO.label}>
          <div className="hero__media" data-hero-media="">
            {/* eslint-disable-next-line @next/next/no-img-element -- foto do template vinda do Storage, scroll-driven via ref/dataset, nao se beneficia do next/image */}
            <img src={HERO.imgSrc} alt={HERO.imgAlt} width="2048" height="1360" fetchPriority="high" data-hero-img="" />
          </div>

          <Header variant="hero" />

          <div className="hero__content" data-hero-content="">
            <h1 className="hero__title">
              {HERO.title.map((line) => (
                <span key={line} className="line">
                  <span className="line__inner">{line}</span>
                </span>
              ))}
            </h1>
            <a className="btn btn--light hero__cta" href={HERO.ctaHref}>
              <span>{HERO.cta}</span>
            </a>
          </div>
        </section>
      </div>

      <section className="details" data-details="" aria-label={DETAILS.label}>
        <div className="details__panel details__panel--info">
          <div className="details__address">
            <p className="details__street">
              {DETAILS.address.map((line) => (
                <span key={line} className="line">
                  <span className="line__scrub" data-scrub-line="">
                    {line}
                  </span>
                </span>
              ))}
            </p>
            <p className="details__lede" data-scrub-lede="">
              {DETAILS.lede}
            </p>
          </div>
          <dl className="details__counts" data-scrub-counts="">
            {DETAILS.counts.map((c) => (
              <Stat key={c.label} label={c.label} value={c.value} size="md" />
            ))}
          </dl>
        </div>

        <div className="details__panel details__panel--aside">
          <div className="stats-panel" data-stats="">
            <dl className="stats-panel__row" data-scrub-stats="">
              <Stat label={DETAILS.area.label} value={DETAILS.area.value} size="xl" className="stat--area" />
              <div className="stats-panel__pair">
                {DETAILS.pair.map((c) => (
                  <Stat key={c.label} label={c.label} value={c.value} size="md" />
                ))}
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
