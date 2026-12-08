/* ==========================================================================
   The Arden — interactions (adaptado do prompt original do UberDesigner)
   - fluid rem scale (1rem = 10 design px @ 1444)
   - smooth scroll (Lenis)
   - Hero scene (scroll-linked)
   - The Building: staggered layers close into one row
   - timed reveals, FAQ accordion + sticky aside, content header que recolhe
   ========================================================================== */
import Lenis from "lenis";

export const CFG = {
  maxWidth: 2560,
  slack: 2,
  mediaParallax: 0.3,
  contentParallax: 0.12,
  statsStarts: [0.25, 0.38, 0.47],
  lineStarts: [0.06, 0.15, 0.22, 0.28],
  lineSpan: 0.34,
  ledeWindow: [0.36, 0.7],
  countStarts: [0.52, 0.66, 0.76],
  featureStep: 16,
  featureEndAt: 0.12,
  lineGap: 90,
  lineGapDecay: 0.82,
  cardOffsets: [0, 120, 200],
  revealMargin: "0px 0px -10% 0px",
  headerHideAfter: 20,
  headerThreshold: 36,
  lenis: { lerp: 0.085, wheelMultiplier: 0.95 },
  anchorDuration: 1.6,
  resizeSettle: 120,
  fontWait: 800,
} as const;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const window01 = (p: number, start: number, end: number) => clamp((p - start) / (end - start), 0, 1);
const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => {
  const el = ctx.querySelector<T>(sel);
  if (!el) throw new Error(`Arden: missing ${sel}`);
  return el;
};
const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => [...ctx.querySelectorAll<T>(sel)];
const at = <T>(list: readonly T[], i: number): T => list[i] ?? list[list.length - 1];

type StyleProp = "transform" | "opacity";
type Token = { type: "space" } | { type: "br" } | { type: "word"; text: string; cls: string; el?: HTMLSpanElement };

const tokenCache = new WeakMap<HTMLElement, Token[]>();

function lineDelay(i: number) {
  let d = 0;
  let gap: number = CFG.lineGap;
  for (let k = 0; k < Math.min(i, 5); k++) {
    d += gap;
    gap *= CFG.lineGapDecay;
  }
  return Math.round(d);
}

function tokenize(el: HTMLElement): Token[] {
  const tokens: Token[] = [];
  const pushText = (text: string, cls: string) => {
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) tokens.push({ type: "space" });
      else part.split(/(?<=-)/).forEach((w) => tokens.push({ type: "word", text: w, cls }));
    });
  };
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) pushText(node.textContent ?? "", "");
    else if (node.nodeName === "BR") tokens.push({ type: "br" });
    else pushText(node.textContent ?? "", node instanceof Element ? node.className : "");
  });
  return tokens;
}

function wordEl(t: { text: string; cls: string }) {
  const s = document.createElement("span");
  s.textContent = t.text;
  if (t.cls) s.className = t.cls;
  return s;
}

function splitLines(el: HTMLElement) {
  let tokens = tokenCache.get(el);
  if (!tokens) tokenCache.set(el, (tokens = tokenize(el)));

  el.textContent = "";
  const frag = document.createDocumentFragment();
  tokens.forEach((t) => {
    if (t.type === "space") frag.appendChild(document.createTextNode(" "));
    else if (t.type === "br") frag.appendChild(document.createElement("br"));
    else frag.appendChild((t.el = wordEl(t)));
  });
  el.appendChild(frag);

  const lines: Token[][] = [];
  let line: Token[] | null = null;
  let lastTop: number | null = null;
  tokens.forEach((t) => {
    if (t.type === "br") {
      lastTop = null;
      return;
    }
    if (t.type === "space") {
      if (line) line.push(t);
      return;
    }
    const top = t.el ? t.el.offsetTop : 0;
    if (lastTop === null || Math.abs(top - lastTop) > 2) {
      line = [];
      lines.push(line);
      lastTop = top;
    }
    line?.push(t);
  });

  el.textContent = "";
  lines.forEach((words, i) => {
    while (words.length && words[words.length - 1].type === "space") words.pop();
    const outer = document.createElement("span");
    outer.className = "line";
    const inner = document.createElement("span");
    inner.className = "line__inner";
    inner.style.setProperty("--line-delay", `${lineDelay(i)}ms`);
    words.forEach((t) => {
      if (t.type === "word") inner.appendChild(wordEl(t));
      else inner.appendChild(document.createTextNode(" "));
    });
    outer.appendChild(inner);
    el.appendChild(outer);
  });
  el.classList.add("is-split");
}

export function startSite(): () => void {
  const root = document.documentElement;
  // Classes de estado (is-loaded, header-hidden) ficam no wrapper .arden-root,
  // nao no <html> inteiro — essa pagina roda dentro de um site com outras
  // rotas, entao nao pode escrever no <html> do portal. So --vw continua no
  // <html> mesmo, porque unidade rem sempre olha pro font-size dele.
  const stateRoot = $(".arden-root");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cleanups: Array<() => void> = [];
  const listen = <K extends keyof WindowEventMap>(
    target: Window,
    type: K,
    fn: (e: WindowEventMap[K]) => void,
    opts?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };

  const styleCache = new WeakMap<HTMLElement, Partial<Record<StyleProp, string>>>();
  const write = (el: HTMLElement, prop: StyleProp, value: string) => {
    let c = styleCache.get(el);
    if (!c) styleCache.set(el, (c = {}));
    if (c[prop] !== value) {
      el.style[prop] = value;
      c[prop] = value;
    }
  };
  const setY = (el: HTMLElement, px: number) => write(el, "transform", `translate3d(0, ${px.toFixed(2)}px, 0)`);
  const setYPercent = (el: HTMLElement, pct: number) => write(el, "transform", `translate3d(0, ${pct.toFixed(2)}%, 0)`);
  const setOpacity = (el: HTMLElement, o: number) => write(el, "opacity", o >= 0.999 ? "" : o.toFixed(3));

  function setScale() {
    const cw = root.clientWidth;
    const w = cw < 1024 ? cw : clamp(cw, 1024, CFG.maxWidth);
    root.style.setProperty("--vw", `${w}px`);
  }
  setScale();

  const heroPin = $("[data-hero-pin]");
  const heroMedia = $("[data-hero-media]");
  const heroImg = $<HTMLImageElement>("[data-hero-img]");
  const heroContent = $("[data-hero-content]");
  const details = $("[data-details]");
  const stats = $("[data-stats]");
  const featureRow = $("[data-feature-row]");
  const featureLayers = $$("[data-feature-layer]");
  const content = $(".content");
  const contentHeader = $("[data-content-header]");

  const statPair = (stat: HTMLElement) => ({ value: $(".mask > span", stat), label: $(".label", stat) });
  const statsItems = $$("[data-scrub-stats] .stat").map(statPair);
  const countItems = $$("[data-scrub-counts] .stat").map(statPair);
  const addressLines = $$("[data-scrub-line]");
  const lede = $("[data-scrub-lede]");

  const splitTargets = $$("[data-split]");
  const splitAll = () => splitTargets.forEach(splitLines);

  $$("[data-card]").forEach((card, i) => {
    card.style.setProperty("--c", `${at(CFG.cardOffsets, i)}ms`);
  });

  const revealTargets = $$("[data-reveal], [data-split], [data-card], [data-card-details]");
  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: CFG.revealMargin, threshold: 0 },
    );
    revealTargets.forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());
  }

  let lenis: Lenis | null = null;
  if (!reduceMotion) {
    lenis = new Lenis({
      lerp: CFG.lenis.lerp,
      wheelMultiplier: CFG.lenis.wheelMultiplier,
      smoothWheel: true,
      anchors: false,
    });
    const l = lenis;
    cleanups.push(() => l.destroy());
  }

  const scrollToTarget = (target: number | HTMLElement) => {
    if (lenis) lenis.scrollTo(target, { duration: CFG.anchorDuration, easing: easeOutQuart });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  const onClick = (e: MouseEvent) => {
    const a = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    const id = a.getAttribute("href") ?? "";
    e.preventDefault();
    if (a.hasAttribute("data-scroll-top")) {
      scrollToTarget(0);
      return;
    }
    if (id.length < 2) return;
    const target = document.querySelector<HTMLElement>(id);
    if (target) scrollToTarget(target);
  };
  document.addEventListener("click", onClick);
  cleanups.push(() => document.removeEventListener("click", onClick));

  type Metrics = {
    rem: number;
    H: number;
    pin: number;
    P: number;
    B: number;
    rowTop: number;
    rowH: number;
    step: number;
    contentTop: number;
  };
  let m: Metrics;

  function measure() {
    const rem = parseFloat(getComputedStyle(root).fontSize);
    const H = window.innerHeight;
    const sy = window.scrollY;

    m = {
      rem,
      H,
      pin: Math.max(0, heroPin.getBoundingClientRect().height - H),
      P: details.getBoundingClientRect().height,
      B: stats.getBoundingClientRect().height,
      rowTop: featureRow.getBoundingClientRect().top + sy,
      rowH: featureRow.offsetHeight,
      step: CFG.featureStep * rem,
      contentTop: content.getBoundingClientRect().top + sy,
    };
  }

  function updateHero(s: number) {
    const { pin, H, P, B } = m;
    const t = s - pin;

    const travel = clamp(t, 0, H);
    setY(heroMedia, travel * CFG.mediaParallax);
    setY(heroContent, travel * CFG.contentParallax);

    const rest = H + P - t;
    const D = B - pin + CFG.slack;
    const T1 = Math.min(2 * D, P);
    let bottom: number;
    if (t <= 0) {
      bottom = H + D - t;
    } else if (t < T1) {
      const u = 1 - t / T1;
      bottom = H + D * u * u;
    } else {
      bottom = H;
    }
    setY(stats, Math.min(bottom, rest) - rest);

    const hold = pin > 0 ? clamp(s / pin, 0, 1) : 1;
    statsItems.forEach((item, i) => {
      const k = easeOutCubic(window01(hold, CFG.statsStarts[i] ?? 0, 1));
      setYPercent(item.value, (1 - k) * 110);
      setOpacity(item.label, k);
    });

    const q = clamp(t / P, 0, 1);
    addressLines.forEach((el, i) => {
      const start = at(CFG.lineStarts, i);
      const k = easeOutCubic(window01(q, start, start + CFG.lineSpan));
      setYPercent(el, (1 - k) * 112);
    });
    const kl = easeOutCubic(window01(q, CFG.ledeWindow[0], CFG.ledeWindow[1]));
    setY(lede, (1 - kl) * 1.2 * m.rem);
    setOpacity(lede, kl);
    countItems.forEach((item, i) => {
      const k = easeOutCubic(window01(q, CFG.countStarts[i] ?? 0, 1));
      setYPercent(item.value, (1 - k) * 110);
      setOpacity(item.label, k);
    });
  }

  function updateBuilding(s: number) {
    const rowTopInView = m.rowTop - s;
    const span = m.H * (1 - CFG.featureEndAt);
    const p = clamp((m.H - rowTopInView) / span, 0, 1);
    const k = 1 - smoothstep(p);
    featureLayers.forEach((layer, i) => setY(layer, (i + 1) * m.step * k));
  }

  let headerHidden = false;
  let headerAcc = 0;
  const setHeaderHidden = (hidden: boolean) => {
    headerHidden = hidden;
    contentHeader.classList.toggle("is-hidden", hidden);
    stateRoot.classList.toggle("header-hidden", hidden);
  };
  function updateHeader(s: number, ds: number) {
    const stuckFar = s > m.contentTop + CFG.headerHideAfter * m.rem;
    if (!stuckFar) {
      headerAcc = 0;
      if (headerHidden) setHeaderHidden(false);
      return;
    }
    headerAcc = ds > 0 ? Math.max(0, headerAcc) + ds : Math.min(0, headerAcc) + ds;
    const next = headerAcc > CFG.headerThreshold ? true : headerAcc < -CFG.headerThreshold ? false : headerHidden;
    if (next !== headerHidden) setHeaderHidden(next);
  }

  let lastS: number | null = null;
  let dirty = true;
  let raf = 0;

  function render() {
    const s = window.scrollY;
    if (!dirty && s === lastS) return;
    const ds = lastS === null ? 0 : s - lastS;
    if (!reduceMotion) {
      updateHero(s);
      updateBuilding(s);
    }
    updateHeader(s, ds);
    lastS = s;
    dirty = false;
  }

  function frame(time: number) {
    if (lenis) lenis.raf(time);
    render();
    raf = requestAnimationFrame(frame);
  }
  cleanups.push(() => cancelAnimationFrame(raf));

  const faqItems = $$(".faq-item");
  const setItem = (item: HTMLElement, open: boolean) => {
    item.classList.toggle("is-open", open);
    $(".faq-item__q", item).setAttribute("aria-expanded", String(open));
    ($(".faq-item__a", item) as HTMLElement).inert = !open;
  };
  faqItems.forEach((item) => {
    setItem(item, false);
    const q = $(".faq-item__q", item);
    const toggle = () => {
      const open = !item.classList.contains("is-open");
      faqItems.forEach((other) => other !== item && other.classList.contains("is-open") && setItem(other, false));
      setItem(item, open);
    };
    q.addEventListener("click", toggle);
    cleanups.push(() => q.removeEventListener("click", toggle));
  });

  let resizeTimer = 0;
  function onResize() {
    setScale();
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      splitAll();
      measure();
      dirty = true;
      if (lenis) lenis.resize();
    }, CFG.resizeSettle);
    measure();
    dirty = true;
  }
  listen(window, "resize", onResize);
  cleanups.push(() => clearTimeout(resizeTimer));

  let alive = true;
  cleanups.push(() => {
    alive = false;
  });

  splitAll();
  measure();
  raf = requestAnimationFrame(frame);

  const fontsReady: Promise<unknown> = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => {
    if (!alive) return;
    splitAll();
    measure();
    dirty = true;
  });

  const onLoad = () => {
    measure();
    dirty = true;
  };
  if (document.readyState === "complete") queueMicrotask(onLoad);
  else listen(window, "load", onLoad);

  const showImage = () => {
    if (alive) heroImg.classList.add("is-ready");
  };
  const decode = () => (heroImg.decode ? heroImg.decode() : Promise.resolve()).then(showImage, showImage);
  if (heroImg.complete && heroImg.naturalWidth) {
    decode();
  } else {
    heroImg.addEventListener("load", decode, { once: true });
    cleanups.push(() => heroImg.removeEventListener("load", decode));
  }

  let entranceTimer = 0;
  let entranceRaf = 0;
  Promise.race([
    fontsReady,
    new Promise((r) => {
      entranceTimer = window.setTimeout(r, CFG.fontWait);
    }),
  ]).then(() => {
    if (!alive) return;
    entranceRaf = requestAnimationFrame(() => stateRoot.classList.add("is-loaded"));
  });
  cleanups.push(() => {
    clearTimeout(entranceTimer);
    cancelAnimationFrame(entranceRaf);
  });

  return () => cleanups.reverse().forEach((fn) => fn());
}
