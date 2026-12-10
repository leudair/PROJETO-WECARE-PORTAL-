export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Maps `value` from [a, b] to [0, 1], clamped. */
export const range = (value: number, a: number, b: number) => clamp((value - a) / (b - a));

export type Rect = { x0: number; y0: number; x1: number; y1: number };

export const rect = (x: number, y: number, w: number, h: number): Rect => ({ x0: x, y0: y, x1: x + w, y1: y + h });
export const width = (r: Rect) => r.x1 - r.x0;
export const height = (r: Rect) => r.y1 - r.y0;
export const centerX = (r: Rect) => (r.x0 + r.x1) / 2;
export const centerY = (r: Rect) => (r.y0 + r.y1) / 2;

export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x0: lerp(a.x0, b.x0, t),
  y0: lerp(a.y0, b.y0, t),
  x1: lerp(a.x1, b.x1, t),
  y1: lerp(a.y1, b.y1, t),
});

export type Size = { w: number; h: number };

/** Size of an image with `aspect` that covers a w x h box (object-fit: cover). */
export const cover = (w: number, h: number, aspect: number): Size =>
  w / h > aspect ? { w, h: w / aspect } : { w: h * aspect, h };

/** Scale that makes `size` cover `r`. */
export const coverScale = (r: Rect, size: Size) => Math.max(width(r) / size.w, height(r) / size.h);

/** CSS-like cubic-bezier easing. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const a = (p1: number, p2: number) => 1 - 3 * p2 + 3 * p1;
  const b = (p1: number, p2: number) => 3 * p2 - 6 * p1;
  const c = (p1: number) => 3 * p1;
  const curve = (t: number, p1: number, p2: number) => ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const slope = (t: number, p1: number, p2: number) => 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      t -= (curve(t, x1, x2) - x) / s;
    }
    if (t < 0 || t > 1 || Math.abs(curve(t, x1, x2) - x) > 1e-4) {
      let lo = 0;
      let hi = 1;
      t = x;
      for (let i = 0; i < 24; i++) {
        const v = curve(t, x1, x2);
        if (Math.abs(v - x) < 1e-5) break;
        if (v < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return curve(t, y1, y2);
  };
}

export const ease = {
  /** Main camera moves: slow start, decisive middle, long soft landing. */
  move: bezier(0.62, 0, 0.28, 1),
  inOut: bezier(0.65, 0, 0.35, 1),
  out: bezier(0.22, 1, 0.36, 1),
  in: bezier(0.55, 0, 0.75, 0.2),
  sine: (t: number) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2,
};

export type RGB = readonly [number, number, number];

export const mixColor = (a: RGB, b: RGB, t: number) =>
  `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
