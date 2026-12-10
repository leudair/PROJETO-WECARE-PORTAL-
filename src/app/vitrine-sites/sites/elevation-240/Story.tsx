"use client";

import { useLayoutEffect, useRef } from "react";
import { images } from "./assets";
import { invalidate, onViewportChange, subscribe } from "./lib/scroll";
import { Picture } from "./Picture";
import { HouseAccordion } from "./HouseAccordion";
import { createStory } from "./Story/choreography";

// Line breaks as set in the layout (Figma wraps "the" one line earlier than the browser would).
const HEADING_LINES = [
  "We publish a photo report on",
  "the first of every month and keep",
  "a live camera on the site. You can",
  "see what's done without taking",
  "our word for it",
];

const PHASES = [
  { phase: "Phase 1", houses: "16", status: "Frames and roofs", moveIn: "[Q3 2027]" },
  { phase: "Phase 2", houses: "18", status: "Foundations", moveIn: "[Q2 2028]" },
  { phase: "Phase 3", houses: "14", status: "Sales open", moveIn: "[Q1 2029]" },
];

/**
 * One pinned scene that plays the storyboard "Elevation 240 — Scroll States":
 * Photo report -> 01 street -> 02/03 courtyard -> 04/05 interior with a small
 * card -> 08 The House in one expansion. React only renders the markup; the
 * choreography writes transforms and clip-paths straight to the DOM per frame.
 */
export function Story() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const story = createStory(root.current!);
    const onResize = () => {
      story.resize();
      invalidate();
    };
    onResize();
    const stopViewport = onViewportChange(onResize);
    const unsubscribe = subscribe(story.update);
    return () => {
      unsubscribe();
      stopViewport();
    };
  }, []);

  return (
    <section id="construction-progress" ref={root} className="story" tabIndex={-1} aria-label="Construction progress and the house">
      <span id="gallery" className="story__anchor" tabIndex={-1} aria-label="Gallery" />
      <span id="the-house" className="story__anchor" tabIndex={-1} aria-label="The House" />
      <div className="story__sticky">
        {/* Photo report (Figma 132:4011) */}
        <div className="report" data-el="report">
          <p className="eyebrow report__eyebrow" data-el="report-label">
            THE HOUSE
          </p>
          <span className="rule report__rule" data-el="report-rule" aria-hidden="true" />

          <h2 className="report__heading" data-el="report-heading">
            {HEADING_LINES.map((line, l) => {
              const words = line.split(" ");
              return (
                <span key={l} className="report__line">
                  {words.map((word, i) => (
                    <span key={i}>
                      <span className="report__word" data-word>
                        {word}
                      </span>
                      {i < words.length - 1 ? " " : ""}
                    </span>
                  ))}{" "}
                </span>
              );
            })}
          </h2>

          <div className="phases" role="table" aria-label="Construction phases">
            <div className="phases__row phases__row--head" role="row" data-row>
              <span role="columnheader">Phase</span>
              <span role="columnheader">Houses</span>
              <span role="columnheader">Status</span>
              <span role="columnheader">Move-in</span>
            </div>
            {PHASES.map((row) => (
              <div key={row.phase} className="phases__row" role="row" data-row>
                <span className="phases__cell" role="cell">
                  {row.phase}
                </span>
                <span className="phases__cell" role="cell">
                  {row.houses}
                </span>
                <span className="phases__cell" role="cell">
                  {row.status}
                </span>
                <span className="phases__cell" role="cell">
                  {row.moveIn}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 01 Infrastructure: the report photo opens into the panel */}
        <div className="scene" data-el="street">
          <div className="scene__img" data-el="street-img">
            <Picture image={images.street} />
          </div>
          <span className="scene__shade" data-el="street-shade" />
        </div>

        {/* 02-03 Human friendly */}
        <div className="scene" data-el="courtyard">
          <div className="scene__img" data-el="courtyard-img">
            <Picture image={images.courtyard} />
          </div>
          <span className="scene__shade" data-el="courtyard-shade" />
        </div>

        {/* 04-07 Interior with the house card (Figma 133:4427) */}
        <div className="scene" data-el="interior">
          <div className="scene__img" data-el="interior-img">
            <Picture image={images.interior} />
          </div>
          <span className="scene__dim" data-el="interior-dim" />
          <p className="interior__title" data-el="interior-title" aria-hidden="true">
            The House
          </p>

          {/* The small card grows directly into the full-screen section. */}
          <div className="card" data-el="card">
            <div className="card__render" data-el="card-render">
              <Picture image={images.house} sizes="90vw" />
            </div>

            <h2 className="eyebrow card__label" data-el="card-label">
              THE HOUSE
            </h2>
            <span className="card__rule" data-el="card-rule" aria-hidden="true" />

            <div className="stat card__stat" data-el="card-stat">
              <p className="stat__label">Residential area</p>
              <p className="stat__value">120 m²</p>
            </div>

            {/* 08 The House — Architecture and Specifications (132:4028) */}
            <div className="house" data-el="house">
              <HouseAccordion />

              <div className="spec house__spec house__spec--foundation" data-reveal="2">
                <h3 className="spec__label">Foundation</h3>
                <span className="spec__rule" data-draw="2" aria-hidden="true" />
                <p className="spec__text">
                  Insulated slab on piles, set into the slope. Warm floor from day one, no damp basement.
                </p>
              </div>

              <div className="spec house__spec house__spec--systems" data-reveal="3">
                <h3 className="spec__label">Systems</h3>
                <span className="spec__rule" data-draw="3" aria-hidden="true" />
                <p className="spec__text">
                  Heat pump, underfloor heating, ventilation with heat recovery. Fresh air without opening windows in January.
                </p>
              </div>

              <div className="house__stats">
                {/* residential area: the value itself flies in from the card */}
                <div className="house__stats-slot" data-reveal="4" aria-hidden="true" />
                <div className="house__stats-group">
                  <div className="stat stat--ruled" data-reveal="5">
                    <p className="stat__label">ceiling height</p>
                    <p className="stat__value">4.5 m</p>
                  </div>
                  <div className="stat stat--ruled" data-reveal="6">
                    <p className="stat__label">widest window, floor to ceiling</p>
                    <p className="stat__value">3.2 m</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
