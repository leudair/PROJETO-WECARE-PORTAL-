export type RGB = [number, number, number];

export interface Tokens {
  bg: RGB;
  light: RGB;
  shade: RGB;
  ink: RGB;
  ink2: RGB;
  spec: [RGB, RGB, RGB];
  /** Canvas font strings. */
  font: string;
  fontChip: string;
  textSize: number;
  chipSize: number;
}

function hex(value: string, fallback: RGB): RGB {
  const v = value.trim().replace("#", "");
  const full = v.length === 3 ? v.split("").map((c) => c + c).join("") : v;
  if (!/^[0-9a-f]{6}$/i.test(full)) return fallback;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as RGB;
}

/** Reads the design tokens from tokens.css so the shader and the canvas text follow them. */
export function readTokens(el: Element): Tokens {
  const cs = getComputedStyle(el);
  const get = (name: string) => cs.getPropertyValue(name).trim();
  const family = get("--font") || '"Inter"';
  const weight = get("--font-weight") || "400";
  const textSize = parseFloat(get("--text-size")) || 32;
  const chipSize = parseFloat(get("--chip-size")) || 24;
  return {
    bg: hex(get("--bg"), [0.914, 0.922, 0.933]),
    light: hex(get("--light"), [0.969, 0.973, 0.98]),
    shade: hex(get("--shade"), [0.788, 0.808, 0.839]),
    ink: hex(get("--ink"), [0.078, 0.086, 0.102]),
    ink2: hex(get("--ink-2"), [0.42, 0.447, 0.502]),
    spec: [
      hex(get("--spec-1"), [1, 0.353, 0.541]),
      hex(get("--spec-2"), [1, 0.761, 0.294]),
      hex(get("--spec-3"), [0.353, 0.82, 1]),
    ],
    font: `${weight} ${textSize}px ${family}`,
    fontChip: `${weight} ${chipSize}px ${family}`,
    textSize,
    chipSize,
  };
}
