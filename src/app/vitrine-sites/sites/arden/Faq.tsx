import type { CSSProperties } from "react";
import { FAQ } from "./content";

const numbered = FAQ.groups.map((g, gi) => ({
  ...g,
  first: gi === 0,
  items: g.items.map((item, i) => ({
    ...item,
    n: FAQ.groups.slice(0, gi).reduce((sum, prev) => sum + prev.items.length, 0) + i + 1,
  })),
}));

export function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="faq__aside">
        <div className="faq__aside-inner">
          <div className="faq__heading">
            <p className="label" data-reveal="fade">
              <i aria-hidden="true"></i>
              {FAQ.label}
            </p>
            <h2 className="faq__title" id="faq-title" data-split="">
              {FAQ.title}
            </h2>
          </div>
          <div className="faq__cta" data-reveal="" style={{ "--d": "240ms" } as CSSProperties}>
            <p className="faq__cta-text">{FAQ.ctaText}</p>
            <a className="btn btn--rose" href="#">
              <span>{FAQ.cta}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="faq__list" data-accordion="">
        {numbered.map((g) => [
          <div key={g.label} className={g.first ? "faq__category faq__category--first" : "faq__category"}>
            <p className="label">
              <i aria-hidden="true"></i>
              {g.label}
            </p>
          </div>,
          ...g.items.map(({ q, a, n }) => (
            <div key={q} className="faq-item">
              <h3 className="faq-item__heading">
                <button className="faq-item__q" type="button" aria-expanded="false" aria-controls={`faq-a${n}`} id={`faq-q${n}`}>
                  <span>{q}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element -- icone do Storage */}
                  <img className="faq-item__icon" src={FAQ.icon} width="24" height="24" alt="" />
                </button>
              </h3>
              <div className="faq-item__a" id={`faq-a${n}`} role="region" aria-labelledby={`faq-q${n}`}>
                <div>
                  <p>{a}</p>
                </div>
              </div>
            </div>
          )),
        ])}
      </div>
    </section>
  );
}
