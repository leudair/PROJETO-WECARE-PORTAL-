import {
  centerX,
  centerY,
  clamp,
  cover,
  coverScale,
  ease,
  height,
  lerp,
  lerpRect,
  mixColor,
  range,
  rect,
  width,
  type Rect,
  type RGB,
  type Size,
} from "../lib/math";

/**
 * Scroll length of every act, in viewport heights. The section pins when its
 * top reaches the top of the viewport and the acts play back to back.
 * Frame numbers refer to the Figma storyboard "Elevation 240 — Scroll States".
 */
const ACTS = [
  ["read", 0.55], //  heading finishes lighting up
  ["open", 1.05], //  Photo report → 01   the photo opens into the framed panel
  ["hold1", 0.3],
  ["pushX", 1.3], //  01 → 02 → 03        the courtyard pushes the street out to the left
  ["hold2", 0.3],
  ["pushY", 1.3], //  03 → 04 → 05        the interior rises from below
  ["hold3", 0.35],
  ["morph", 0.95], // 05 → 08             the small card opens straight into The House
  ["rest", 0.3],
] as const;

type Act = (typeof ACTS)[number][0];

/** Measurements from the 1440 x 900 frames, in design pixels. */
const D = {
  inset: 20,
  gapX: 16, // 02: 1046 + 16 + 338
  gapY: 20, // 04: 665 + 20 + 175
  photo: { x: 964, y: 166, w: 456, h: 452 },
  card: { w: 464, h: 290 }, // 05 / 06
  renderSmall: { right: 9, top: 46, w: 350 },
  render: { top: 63, w: 1267, h: 716 }, // 08, flush right
  cardPad: 18.08,
  cardRuleY: 35.26,
  labelScale: 10.85 / 12,
  label: { x: 20, y: 76 },
  ruleY: 95,
  statPadX: 16,
  stat: { x: 37, y: 758, h: 105.6 },
  titleX: 20,
  titleHalf: 43,
};

const ASPECT = {
  street: 2560 / 1600,
  courtyard: 2752 / 1536,
  interior: 2688 / 1520,
};

const CARD: RGB = [0xf2, 0xf1, 0xf1];
const PAPER: RGB = [0xf1, 0xf2, 0xf1];
const MUTED: RGB = [0x94, 0x94, 0x94];
const WHITE: RGB = [0xff, 0xff, 0xff];

export function createStory(root: HTMLElement) {
  const one = (name: string) => root.querySelector<HTMLElement>(`[data-el="${name}"]`)!;
  const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
  const byIndex = (attr: string) =>
    all(`[${attr}]`).sort((a, b) => Number(a.getAttribute(attr)) - Number(b.getAttribute(attr)));

  const el = {
    report: one("report"),
    reportLabel: one("report-label"),
    reportRule: one("report-rule"),
    heading: one("report-heading"),
    words: all("[data-word]"),
    rows: all("[data-row]"),
    street: one("street"),
    streetImg: one("street-img"),
    streetShade: one("street-shade"),
    courtyard: one("courtyard"),
    courtyardImg: one("courtyard-img"),
    courtyardShade: one("courtyard-shade"),
    interior: one("interior"),
    interiorImg: one("interior-img"),
    interiorDim: one("interior-dim"),
    title: one("interior-title"),
    card: one("card"),
    cardLabel: one("card-label"),
    cardRule: one("card-rule"),
    render: one("card-render"),
    stat: one("card-stat"),
    house: one("house"),
    reveals: byIndex("data-reveal"),
    draws: byIndex("data-draw"),
  };

  // Layout state, refreshed on resize
  let W = 1440;
  let H = 900;
  let u = 1;
  let v = 1;
  let s = 1;
  let top = 0;
  let panelTop = 60;
  const navLogo = document.querySelector<HTMLElement>("[data-nav-logo]");
  const navLinks = document.querySelector<HTMLElement>("[data-nav-links]");
  const hero = document.querySelector<HTMLElement>(".hero");
  let logoPoint = { x: 90, y: 30 };
  let linksPoint = { x: 1251, y: 30 };
  const setTone = (node: HTMLElement | null, tone: "hero" | "media" | "dark" | "light") => {
    if (node && node.dataset.tone !== tone) node.dataset.tone = tone;
  };
  const start = {} as Record<Act, number>;
  const length = {} as Record<Act, number>;
  const base = {
    street: { w: 0, h: 0 } as Size,
    courtyard: { w: 0, h: 0 } as Size,
    interior: { w: 0, h: 0 } as Size,
    render: { w: 0, h: 0 } as Size,
  };

  const setSize = (node: HTMLElement, size: Size) => {
    node.style.width = `${size.w}px`;
    node.style.height = `${size.h}px`;
  };

  function resize() {
    W = document.documentElement.clientWidth;
    H = window.innerHeight;
    u = W / 1440;
    v = H / 900;
    s = Math.min(u, v);
    panelTop = Math.max(60 * u, (navLogo?.closest("nav")?.getBoundingClientRect().height ?? 61 * u) - u);
    const center = (node: HTMLElement | null, fallback: { x: number; y: number }) => {
      if (!node) return fallback;
      const bounds = node.getBoundingClientRect();
      return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    };
    logoPoint = center(navLogo, logoPoint);
    linksPoint = center(navLinks, linksPoint);

    let acc = 0;
    for (const [name, len] of ACTS) {
      start[name] = acc * H;
      length[name] = len * H;
      acc += len;
    }
    root.style.height = `${H + acc * H}px`;
    top = root.getBoundingClientRect().top + window.scrollY;
    root.querySelector<HTMLElement>("#gallery")!.style.top = `${start.hold1}px`;
    root.querySelector<HTMLElement>("#the-house")!.style.top = `${start.rest}px`;

    const panelW = W - 2 * D.inset * u;
    const panelH = H - panelTop - D.inset * u;
    base.street = cover(panelW, panelH, ASPECT.street);
    base.courtyard = cover(panelW, panelH, ASPECT.courtyard);
    base.interior = cover(W, H, ASPECT.interior);
    base.render = { w: D.render.w * s, h: D.render.h * s };
    setSize(el.streetImg, base.street);
    setSize(el.courtyardImg, base.courtyard);
    setSize(el.interiorImg, base.interior);
    setSize(el.render, base.render);
  }

  // DOM writers
  const show = (node: HTMLElement, visible: boolean) => {
    const value = visible ? "visible" : "hidden";
    if (node.style.visibility !== value) node.style.visibility = value;
  };

  const clip = (node: HTMLElement, r: Rect) => {
    const visible = width(r) > 0.5 && height(r) > 0.5;
    show(node, visible);
    // Clear the old window as well: explicitly visible descendants can outlive
    // a hidden parent when scrolling back past the beginning of a scene.
    node.style.clipPath = visible ? `inset(${r.y0}px ${W - r.x1}px ${H - r.y1}px ${r.x0}px)` : "inset(50%)";
  };

  /** Centres an image layer of `size` on (cx, cy) and scales it around its centre. */
  const place = (node: HTMLElement, size: Size, cx: number, cy: number, scale: number) => {
    node.style.transform = `translate3d(${cx - size.w / 2}px, ${cy - size.h / 2}px, 0) scale(${scale})`;
  };

  const move = (node: HTMLElement, x: number, y: number, scale = 1) => {
    node.style.transform = `translate3d(${x}px, ${y}px, 0)${scale === 1 ? "" : ` scale(${scale})`}`;
  };

  // Frame
  function update(scrollY: number) {
    const p = scrollY - top; // px travelled since the section top hit the viewport top
    const act = (name: Act) => clamp((p - start[name]) / length[name]);
    const entry = clamp((p + H) / H); // 0 -> section top at the viewport bottom, 1 -> pinned

    const tOpen = act("open");
    const tPushX = act("pushX");
    const tPushY = act("pushY");
    const tMorph = act("morph");
    if (tPushY <= 0) {
      const heroTone = hero?.classList.contains("hero--sequence") && hero.dataset.contentVisible !== "true" ? "media" : "hero";
      setTone(navLogo, -p > logoPoint.y ? heroTone : "dark");
      setTone(navLinks, -p > linksPoint.y ? heroTone : "dark");
    }

    const O = ease.move(tOpen);
    const X = ease.move(tPushX);
    const Y = ease.move(tPushY);
    const M = ease.move(tMorph);

    const inset = D.inset * u;
    const panel: Rect = { x0: inset, y0: panelTop, x1: W - inset, y1: H - inset };
    const full: Rect = { x0: 0, y0: 0, x1: W, y1: H };
    const photo = rect(D.photo.x * u, D.photo.y * v, D.photo.w * u, D.photo.h * v);

    // Photo report: type
    const reportVisible = tOpen < 1;
    show(el.report, reportVisible);
    if (reportVisible) {
      const fade = 1 - range(tOpen, 0, 0.28);
      el.reportLabel.style.opacity = String(range(entry, 0.18, 0.5) * fade);
      el.reportRule.style.opacity = String(fade);
      el.reportRule.style.transform = `scaleX(${ease.out(range(entry, 0.22, 0.85))})`;

      // the heading drifts into place while the section arrives...
      el.heading.style.transform = `translate3d(0, ${(1 - ease.out(range(entry, 0.12, 1))) * 64 * u}px, 0)`;
      // ...lights up word by word (the white/grey split in the layout is this moment)...
      const lit = range(p, -0.5 * H, start.open - 0.08 * H);
      const n = el.words.length;
      const head = lit * (n + 3);
      el.words.forEach((word, i) => {
        word.style.color = mixColor(MUTED, WHITE, clamp((head - i) / 3));
        // ...and lifts away in a ripple when the photo starts to open.
        const out = ease.in(clamp(tOpen * 3.1 - (i / n) * 0.7));
        word.style.opacity = String(1 - out);
        word.style.transform = out > 0 ? `translate3d(0, ${-30 * u * out}px, 0)` : "";
      });

      el.rows.forEach((row, i) => {
        const a = 0.72 + i * 0.05;
        const enter = ease.out(range(entry, a, a + 0.13));
        const leave = ease.in(range(tOpen, i * 0.025, 0.26 + i * 0.025));
        row.style.opacity = String(enter * (1 - leave));
        row.style.transform = `translate3d(0, ${((1 - enter) * 18 - leave * 10) * u}px, 0)`;
      });
    }

    // Street: report photo -> 01 -> pushed out (02)
    const splitX = lerp(panel.x1 + D.gapX * u, panel.x0, X);
    const streetZoom = lerp(1.16, 1, ease.sine(range(p, -H, start.pushX)));
    let streetWin: Rect;
    let streetScale: number;
    let streetCX: number;
    let streetCY: number;
    if (tPushX > 0) {
      streetWin = { ...panel, x1: splitX - D.gapX * u };
      streetScale = 1;
      streetCX = centerX(streetWin);
      streetCY = centerY(streetWin);
    } else if (tOpen > 0) {
      streetWin = lerpRect(photo, panel, O);
      streetScale = coverScale(streetWin, base.street) * streetZoom;
      streetCX = centerX(streetWin);
      streetCY = centerY(streetWin);
    } else {
      // arriving with the section: the photo is uncovered from the bottom up
      const reveal = ease.out(range(entry, 0.2, 0.66));
      streetWin = { ...photo, y0: lerp(photo.y1, photo.y0, reveal) };
      streetScale = coverScale(photo, base.street) * streetZoom;
      streetCX = centerX(photo);
      streetCY = centerY(photo);
    }
    clip(el.street, streetWin);
    place(el.streetImg, base.street, streetCX, streetCY, streetScale);
    el.streetShade.style.opacity = String(0.38 * ease.in(tPushX));

    // Courtyard: in from the right (02-03), pushed up (04)
    const splitY = lerp(panel.y1 + D.gapY * u, panel.y0, Y);
    const courtyardWin: Rect =
      tPushY > 0 ? { ...panel, y1: splitY - D.gapY * u } : tPushX > 0 ? { ...panel, x0: splitX } : { ...panel, x0: W };
    clip(el.courtyard, courtyardWin);
    if (tPushX > 0 && tPushY < 1) {
      const zoom = lerp(1.14, 1, ease.out(range(p, start.pushX, start.pushY)));
      place(el.courtyardImg, base.courtyard, centerX(courtyardWin), centerY(courtyardWin), zoom);
      el.courtyardShade.style.opacity = String(0.38 * ease.in(tPushY));
    }

    // Interior: rises, then loses its frame as the card fills the screen
    const bleedInset = lerp(inset, 0, M);
    const interiorWin: Rect =
      tMorph > 0
        ? { x0: bleedInset, y0: lerp(panelTop, 0, M), x1: W - bleedInset, y1: H - bleedInset }
        : tPushY > 0
          ? { ...panel, y0: splitY }
          : { ...panel, y0: H };
    clip(el.interior, interiorWin);
    const cardEnter = ease.out(range(tPushY, 0.72, 0.98));
    show(el.card, cardEnter > 0);
    el.card.style.opacity = String(cardEnter);
    if (tPushY <= 0) {
      el.house.inert = true;
      el.house.style.pointerEvents = "none";
      return;
    }

    const winCY = centerY(interiorWin);
    const coverH = lerp(panel.y1 - panel.y0, H, M);
    const fit = cover(W, coverH, ASPECT.interior).w / base.interior.w;
    const settle = lerp(1.1, 1, ease.out(range(p, start.pushY, start.morph)));
    const recede = lerp(1, 1.06, M);
    place(el.interiorImg, base.interior, W / 2, winCY, fit * settle * recede);
    el.interiorDim.style.opacity = String(0.2 + 0.3 * M);
    move(el.title, interiorWin.x0 + D.titleX * u, winCY - D.titleHalf * u);
    el.title.style.opacity = String(1 - range(M, 0, 0.45));

    // House card: one continuous small -> full-screen transition
    const cardSmall = rect(W / 2, winCY - (D.card.h / 2) * u + (1 - cardEnter) * 24 * u, D.card.w * u, D.card.h * u);
    const card = lerpRect(cardSmall, full, M);
    const onCard = (point: { x: number; y: number }) =>
      point.x >= card.x0 && point.x <= card.x1 && point.y >= card.y0 && point.y <= card.y1;
    setTone(navLogo, onCard(logoPoint) ? "light" : "dark");
    setTone(navLinks, onCard(linksPoint) ? "light" : "dark");
    clip(el.card, card);
    show(el.card, cardEnter > 0);
    el.card.style.backgroundColor = mixColor(CARD, PAPER, M);

    // Keep the house on the same progress as its frame, without a second settle.
    const renderSmall = {
      x: cardSmall.x1 - (D.renderSmall.right + D.renderSmall.w) * u,
      y: cardSmall.y0 + D.renderSmall.top * u,
      w: D.renderSmall.w * u,
    };
    const renderFinal = { x: W - base.render.w, y: Math.max(D.render.top * v, panelTop + 3 * u), w: base.render.w };
    move(
      el.render,
      lerp(renderSmall.x, renderFinal.x, M),
      lerp(renderSmall.y, renderFinal.y, M),
      lerp(renderSmall.w, renderFinal.w, M) / base.render.w,
    );

    // header of the card -> header of the section
    const pad = lerp(D.cardPad * u, D.label.x * u, M);
    move(
      el.cardLabel,
      card.x0 + pad,
      card.y0 + lerp(D.cardPad * u, Math.max(D.label.y * v, panelTop + 16 * u), M),
      lerp(D.labelScale, 1, M),
    );
    const ruleX = card.x0 + pad;
    const ruleW = card.x1 - pad - ruleX;
    el.cardRule.style.transform = `translate3d(${ruleX}px, ${card.y0 + lerp(D.cardRuleY * u, Math.max(D.ruleY * v, panelTop + 35 * u), M) - 0.5}px, 0) scaleX(${ruleW / (1400 * u)})`;

    // residential area: bottom-left of the card -> first cell of the statistics row
    move(el.stat, card.x0 + lerp(D.statPadX * u, D.stat.x * u, M), lerp(card.y1 - D.stat.h * u, card.y0 + D.stat.y * v, M));

    // the rest of The House assembles once the card has nearly filled the screen
    el.reveals.forEach((node, i) => {
      const a = 0.46 + i * 0.065;
      const t = ease.out(range(tMorph, a, Math.min(1, a + 0.3)));
      node.style.opacity = String(t);
      node.style.transform = `translate3d(0, ${(1 - t) * 22 * u}px, 0)`;
    });
    el.draws.forEach((node, i) => {
      const a = 0.5 + i * 0.065;
      node.style.transform = `scaleX(${ease.out(range(tMorph, a, Math.min(1, a + 0.34)))})`;
    });

    const interactive = tMorph > 0.98;
    el.house.inert = !interactive;
    el.house.style.pointerEvents = interactive ? "auto" : "none";
  }

  return { resize, update };
}
