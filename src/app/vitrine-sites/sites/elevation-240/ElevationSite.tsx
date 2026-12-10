"use client";

import { useEffect } from "react";
import { Hero } from "./Hero";
import { Story } from "./Story";
import { Navbar } from "./Navbar";
import { startScroll, stopScroll, syncDesignUnits } from "./lib/scroll";
import "./elevation.css";

export function ElevationSite() {
  useEffect(() => {
    const teardownUnits = syncDesignUnits();
    startScroll();
    return () => {
      stopScroll();
      teardownUnits();
    };
  }, []);

  return (
    <div className="elevation-root">
      <Navbar />
      <Hero />
      <main>
        <Story />
      </main>
    </div>
  );
}
