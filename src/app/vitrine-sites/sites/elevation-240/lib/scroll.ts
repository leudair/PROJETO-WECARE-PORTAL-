import Lenis from "lenis";

/**
 * One RAF loop for this page: Lenis smooths the native scroll, then every
 * subscriber gets the (smoothed) scroll position. Subscribers are only called
 * when the position changes or after `invalidate()` (resize, mount). Module
 * state here is private to this template (Arden has its own, separate copy),
 * so two demo sites never share or fight over the same scroll loop.
 */
type Listener = (scrollY: number) => void;

const listeners = new Set<Listener>();
let lenis: Lenis | null = null;
let frame = 0;
let lastY = Number.NaN;
let dirty = true;

const readY = () => (lenis ? lenis.scroll : window.scrollY);

export function subscribe(listener: Listener) {
  listeners.add(listener);
  dirty = true;
  return () => {
    listeners.delete(listener);
  };
}

export function invalidate() {
  dirty = true;
}

/** Re-measure pinned sections after a preceding section changes its height. */
export function invalidateLayout() {
  viewportListeners.forEach((fn) => fn());
  dirty = true;
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToElement(target: HTMLElement) {
  const y = target.getBoundingClientRect().top + window.scrollY;
  const focus = () => target.focus({ preventScroll: true });
  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(y, { duration: 1.2, onComplete: focus });
  } else {
    window.scrollTo({ top: y, behavior: "instant" });
    focus();
  }
}

function tick(time: number) {
  lenis?.raf(time);
  const y = readY();
  if (dirty || y !== lastY) {
    lastY = y;
    dirty = false;
    listeners.forEach((fn) => fn(y));
  }
  frame = requestAnimationFrame(tick);
}

export function startScroll() {
  if (frame) return;
  if (!prefersReducedMotion()) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  }
  window.addEventListener("resize", invalidate);
  frame = requestAnimationFrame(tick);
}

export function stopScroll() {
  cancelAnimationFrame(frame);
  frame = 0;
  window.removeEventListener("resize", invalidate);
  lenis?.destroy();
  lenis = null;
}

type ViewportListener = () => void;
const viewportListeners = new Set<ViewportListener>();

/** Called whenever the usable viewport changes (window resize, scrollbar appearing). */
export function onViewportChange(listener: ViewportListener) {
  viewportListeners.add(listener);
  return () => {
    viewportListeners.delete(listener);
  };
}

/** Keeps --u / --v in sync with the scrollbar-free viewport, on the real <html>. */
export function syncDesignUnits() {
  const root = document.documentElement;
  let lastW = -1;
  let lastH = -1;
  const apply = () => {
    const w = root.clientWidth;
    const h = window.innerHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    root.style.setProperty("--u", `${w / 1440}px`);
    root.style.setProperty("--v", `${h / 900}px`);
    viewportListeners.forEach((fn) => fn());
    dirty = true;
  };
  apply();
  const observer = new ResizeObserver(apply);
  observer.observe(root);
  window.addEventListener("resize", apply);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", apply);
    root.style.removeProperty("--u");
    root.style.removeProperty("--v");
  };
}
