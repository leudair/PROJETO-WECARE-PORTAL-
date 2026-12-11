export const TAU = Math.PI * 2;

export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Progress of t through [a, b], clamped to 0..1. */
export const seg = (t: number, a: number, b: number): number => clamp((t - a) / (b - a));

export const sstep = (a: number, b: number, x: number): number => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};

export const eio = (x: number): number => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eout = (x: number): number => 1 - Math.pow(1 - x, 3);

export const backOut = (x: number): number => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

/** 0 → 1 with one soft overshoot. */
export const springOut = (x: number): number =>
  x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9.5 * x) * (1 - x);

/** Rises from a to its peak at m, falls back by b. */
export const bump = (t: number, a: number, m: number, b: number): number =>
  t <= a || t >= b ? 0 : t < m ? eout((t - a) / (m - a)) : 1 - eio((t - m) / (b - m));

/** Deterministic hash, 0..1. Used instead of Math.random(). */
export const hash1 = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type Ease = "lin" | "eio" | "eout" | "back" | "spring" | "ss";
export const EASE: Record<Ease, (x: number) => number> = {
  lin: (x) => x,
  eio,
  eout,
  back: backOut,
  spring: springOut,
  ss: (x) => x * x * (3 - 2 * x),
};
