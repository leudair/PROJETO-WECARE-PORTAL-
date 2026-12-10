"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ASSETS, images, svg } from "./assets";
import { invalidateLayout } from "./lib/scroll";
import { createHeroSequence, type HeroManifest } from "./lib/heroSequence";
import { Picture } from "./Picture";

const TITLE_LINES = ["Between the forest", "and the river"];
const TITLE = TITLE_LINES.join(" ");

const HERO_MANIFEST: HeroManifest = {
  version: "1",
  frameCount: 192,
  pullbackStart: 0.75,
  variants: {
    desktop: { width: 2560, height: 1912, path: `${ASSETS}/hero-sequence/desktop` },
    mobile: { width: 1920, height: 1434, path: `${ASSETS}/hero-sequence/mobile` },
  },
};

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [sequenceReady, setSequenceReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // matchMedia so existe no navegador — esse componente tambem roda uma vez
  // no servidor (Next.js), onde "window" nao existe, diferente do app Vite
  // original (so cliente) de onde esse componente veio.
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const active = !reduced && !failed;

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let frame = 0;
    const img = media.current?.querySelector("img");
    const decoded = img ? img.decode().catch(() => undefined) : Promise.resolve();
    const timeout = new Promise((resolve) => {
      timer = window.setTimeout(resolve, 1400);
    });
    void Promise.race([Promise.all([document.fonts.ready, decoded]), timeout]).then(() => {
      if (!cancelled) frame = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    if (!active) {
      invalidateLayout();
      return;
    }
    // A new sequence starts unready until its first frame is drawn
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSequenceReady(false);
    return createHeroSequence({
      root: root.current!,
      stage: stage.current!,
      media: media.current!,
      canvas: canvas.current!,
      manifest: HERO_MANIFEST,
      onReady: () => setSequenceReady(true),
      onError: () => setFailed(true),
    });
  }, [active]);

  return (
    <header
      id="top"
      tabIndex={-1}
      ref={root}
      data-variant="video"
      className={`hero ${active ? "hero--sequence" : "hero--static"}${ready ? " is-in" : ""}${sequenceReady && active ? " is-sequence-ready" : ""}`}
    >
      <div ref={stage} className="hero__sticky">
        <div ref={media} className="hero__media">
          {active ? (
            // eslint-disable-next-line @next/next/no-img-element -- poster do nosso Storage, usado so uma vez ate o 1o quadro do canvas
            <img
              className="hero__poster"
              src={`${ASSETS}/hero-sequence/poster.webp`}
              alt=""
              width={2560}
              height={1912}
              fetchPriority="high"
            />
          ) : (
            <Picture image={images.hero} priority decorative />
          )}
          <canvas ref={canvas} className="hero__canvas" aria-hidden="true" />
        </div>
        <p className="visually-hidden">
          An aerial construction timelapse of Elevation 240, from an untouched riverside slope to a completed neighborhood.
        </p>
        <h1 className="hero__title" aria-label={TITLE}>
          {TITLE_LINES.map((line, lineIndex) => (
            <span key={line} className="hero__title-mask" aria-hidden="true">
              {Array.from(line).map((char, i) => (
                <span key={i} className="hero__char" style={{ transitionDelay: `${lineIndex * 80 + i * 18}ms` }}>
                  {char === " " ? " " : char}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="hero__description">
          Elevation 240 is for people who want to live outside the city without leaving life behind. The drive to the centre
          takes 40 minutes. The walk to the forest takes four. We kept 70% of the trees, laid the streets along the slope and
          turned every house toward the river.
        </p>
        <button className="hero__cta" type="button">
          Book a call
          <span className="hero__cta-divider" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={svg.ctaDivider} alt="" />
          </span>
        </button>
      </div>
    </header>
  );
}
