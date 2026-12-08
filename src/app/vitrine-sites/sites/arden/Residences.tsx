import { RESIDENCES } from "./content";

export function Residences() {
  return (
    <section className="residences" id="residences" aria-labelledby="residences-title">
      <div className="residences__intro">
        <p className="label" data-reveal="fade">
          <i aria-hidden="true"></i>
          {RESIDENCES.label}
        </p>
        <h2 className="residences__lead" id="residences-title" data-split="">
          {RESIDENCES.lead}
          <span className="muted">{RESIDENCES.leadMuted}</span>
        </h2>
      </div>

      <div className="residence-cards">
        {RESIDENCES.cards.map((c) => (
          <article key={c.key} className="residence-card" data-card="">
            <p className="label">
              <i aria-hidden="true"></i>
              {c.label}
            </p>
            <p className="residence-card__area">
              <span className="mask">
                <span>{c.area}</span>
              </span>
            </p>
            <div className={`residence-card__plan residence-card__plan--${c.key}`} data-plan="">
              {/* eslint-disable-next-line @next/next/no-img-element -- svg estatico do Storage */}
              <img src={c.plan.src} width={c.plan.width} height={c.plan.height} alt={c.plan.alt} />
            </div>
            <div className="residence-card__details" data-card-details="">
              <p className="residence-card__desc">
                {c.desc}
                <span className="muted">{c.descMuted}</span>
              </p>
              <a className="link-arrow" href="#">
                <span className="link-arrow__text">{c.link}</span>
                <span className="link-arrow__icon" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
