import { Fragment, type CSSProperties } from "react";
import { BUILDING } from "./content";

export function Building() {
  return (
    <section className="building" id="building" aria-labelledby="building-title" data-building="">
      <div className="building__intro">
        <p className="label" data-reveal="fade">
          <i aria-hidden="true"></i>
          {BUILDING.label}
        </p>
        <h2 className="building__title" id="building-title" data-split="">
          {BUILDING.title}
        </h2>
      </div>

      <div className="feature-row" data-feature-row="">
        {BUILDING.features.map((f, i) => (
          <div
            key={f.key}
            className={`feature-layer feature-layer--${f.key}`}
            style={{ "--i": i } as CSSProperties}
            {...(i > 0 ? { "data-feature-layer": "" } : {})}
          >
            <article className={f.dark ? "feature-card feature-card--dark" : "feature-card"}>
              {/* eslint-disable-next-line @next/next/no-img-element -- foto do Storage */}
              <img className="feature-card__img" src={f.img} width="1200" height="1607" alt="" loading="lazy" />
              <p className="label">
                <i aria-hidden="true"></i>
                {f.label}
              </p>
              <h3 className="feature-card__title">
                {f.title.map((line, k) => (
                  <Fragment key={line}>
                    {k > 0 && <br />}
                    {line}
                  </Fragment>
                ))}
              </h3>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
