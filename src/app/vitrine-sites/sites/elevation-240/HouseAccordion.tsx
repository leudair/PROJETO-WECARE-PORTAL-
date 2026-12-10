"use client";

import { useId, useState } from "react";

const ITEMS = [
  {
    id: "interior",
    title: "Interior Design",
    // Placeholder copy: the layout only has text for the expanded item.
    text: "Lime plaster, oiled oak and linen. The living room rises to [4.5] m under the roof beams, with a fireplace on one side and glass to the river on the other.",
  },
  {
    id: "architecture",
    title: "Architectural Design",
    text: "A simple gabled volume, wood and stone, large windows facing the river. Ceilings up to [4.5] m in the living room. Nothing extra on the facade: the view is the decoration.",
  },
];

export function HouseAccordion() {
  const [open, setOpen] = useState<string | null>("architecture");
  const uid = useId();

  return (
    <div className="acc house__accordion">
      {ITEMS.map((item, i) => {
        const isOpen = open === item.id;
        const panelId = `${uid}-${item.id}`;
        return (
          <div key={item.id} className={`acc__item${isOpen ? " is-open" : ""}`} data-reveal={i}>
            <h3 className="acc__heading">
              <button
                type="button"
                className="acc__head"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.id)}
              >
                <span>{item.title}</span>
                <span className="acc__icon" aria-hidden="true">
                  [<span className="acc__arrow">↓</span>]
                </span>
              </button>
              <span className="acc__rule" data-draw={i} aria-hidden="true" />
            </h3>
            <div className="acc__body" id={panelId} role="region" aria-label={item.title} aria-hidden={!isOpen}>
              <div className="acc__inner">
                <p className="acc__text">{item.text}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
