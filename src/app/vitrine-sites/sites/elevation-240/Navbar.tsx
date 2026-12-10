"use client";

import type { MouseEvent } from "react";
import { svg } from "./assets";
import { scrollToElement } from "./lib/scroll";

function navigate(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const hash = event.currentTarget.hash;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  scrollToElement(target);
}

export function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <a className="navbar__logo" data-nav-logo data-tone="hero" href="#top" onClick={navigate} aria-label="Elevation 240 — home">
        <span className="navbar__mark" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- icone vetorial do nosso Storage, trocado de cor via CSS (opacity por variante) */}
          <img className="navbar__mark-hero" src={svg.logoAccent} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="navbar__mark-dark" src={svg.logoWhite} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="navbar__mark-light" src={svg.logoDark} alt="" />
        </span>
        <span className="navbar__wordmark" aria-hidden="true">
          Elevation 240
        </span>
      </a>
      <div className="navbar__links" data-nav-links data-tone="hero">
        <a href="#construction-progress" onClick={navigate}>
          How We Build
        </a>
        <a href="#gallery" onClick={navigate}>
          Gallery
        </a>
        <a href="#the-house" onClick={navigate}>
          The House
        </a>
      </div>
    </nav>
  );
}
