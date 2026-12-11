// One frame from the state and the time: geometry → text mask → glass shader.

import { CONTENT, DEMO, EDGE, LAYOUT } from "../content";
import type { View } from "../content";
import { TAU, backOut, bump, clamp, eio, lerp, seg, sstep } from "./math";
import { FRAG, VERT } from "./shader";
import { motion, sendable, val } from "./state";
import type { FileChip, Pressable, State, Target } from "./state";
import type { Tokens } from "./tokens";

const { mid: MID, halfHeight: HH, field: FIELD, buttons: BTN, mask: RECT, chipY: CHIP_Y } = LAYOUT;
const BTN_ID = ["attach", "voice", "send"] as const;
const T = DEMO.length;

/* ── text metrics ── */

export interface Metrics {
  labelW: number;
  chipW: number;
  /** Width of the closed pill. */
  pillW: number;
  /** Half width of the status chip. */
  chipHW: number;
  /** Width of the "+N" chip. */
  moreW: number;
}

let probeCanvas: HTMLCanvasElement | null = null;
/** Width of a string in a canvas font. */
export function textWidth(font: string, text: string): number {
  if (!probeCanvas) probeCanvas = document.createElement("canvas");
  const probe = probeCanvas.getContext("2d")!;
  probe.font = font;
  return probe.measureText(text).width;
}

/** Call after the font has loaded. */
export function measure(tokens: Tokens): Metrics {
  const labelW = textWidth(tokens.font, CONTENT.label);
  const chipW = textWidth(tokens.fontChip, CONTENT.chip);
  return {
    labelW,
    chipW,
    pillW: Math.round(LAYOUT.textDx + labelW + 48),
    chipHW: Math.round((76 + chipW + 30) / 2),
    moreW: Math.round(textWidth(tokens.fontChip, "+8") + 44),
  };
}

/* ── geometry ── */

interface Pill {
  /** 0 = inside the field, 1 = in place (overshoots slightly). */
  c: number;
  on: boolean;
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  /** Smooth-union radius: large while budding, 0 once detached. */
  k: number;
}
export type Chip =
  | (Pill & { kind: "status"; text: string; dots: boolean })
  | (Pill & { kind: "file"; f: FileChip; w: number })
  | (Pill & { kind: "more"; text: string; w: number });

export interface Geom {
  open: number;
  press: number;
  field: { cx: number; cy: number; hw: number; hh: number };
  left: number;
  right: number;
  btn: { b: number; on: boolean; cx: number; cy: number; r: number; k: number }[];
  /** Status chip. */
  chip: Chip;
  /** Status chip, then the attached files, then "+N". */
  chips: Chip[];
  orb: { x: number; y: number; r: number };
  zoom: number;
}

const pressOf = (S: State, k: Pressable, now: number): number =>
  Math.max(val(S.tw.press[k], now), bump(now, S.imp[k], S.imp[k] + 0.09, S.imp[k] + 0.42));

/**
 * Where everything is at time `now`, in component pixels.
 * @param half half of the visible width of the view, in view pixels
 */
export function geom(S: State, now: number, M: Metrics, view: View, half: number): Geom {
  const open = val(S.tw.open, now);
  const press = 1 - 0.035 * pressOf(S, "pill", now) + 0.012 * val(S.tw.hover.pill, now) * (1 - clamp(open));
  const w = lerp(M.pillW, FIELD.width, open);
  const fl = lerp(MID - M.pillW / 2, FIELD.left, open);
  const field = { cx: fl + w / 2, cy: MID, hw: (w / 2) * press, hh: HH * press };
  const left = field.cx - field.hw;
  const right = field.cx + field.hw;

  // three buttons bud off the right end of the field
  const btn = BTN_ID.map((id, i) => {
    const b = val(S.tw.b[i], now);
    const r = lerp(34, BTN.r, clamp(b)) * (1 - 0.075 * pressOf(S, id, now) + 0.03 * val(S.tw.hover[id], now));
    return { b, on: b > 0.002, cx: lerp(right - HH, BTN.x[i], b), cy: MID, r, k: 46 * (1 - sstep(0.7, 1, b)) };
  });

  // The glass never leaves the frame: whatever the camera tween says, the camera stays far enough back for the
  // widest part of the component at this moment. The overshoot of the springs is not counted, it uses the margin.
  const openC = clamp(open);
  const rightC = lerp(MID + M.pillW / 2, FIELD.left + FIELD.width, openC);
  const reach = btn.reduce(
    (m, b, i) => (b.on ? Math.max(m, lerp(rightC - HH, BTN.x[i], clamp(b.b)) + BTN.r - MID) : m),
    Math.max(MID - lerp(MID - M.pillW / 2, FIELD.left, openC), rightC - MID),
  );
  const zoom = Math.min(lerp(view.zoomClosed, view.zoomOpen, val(S.tw.cam, now)), (half - EDGE) / reach);

  // status chip: "N agents working" after sending, or a short notice (microphone blocked …)
  const nt = S.notice ? now - S.notice.t : 1e9;
  const noticeC = backOut(seg(nt, 0, 0.5)) * (1 - eio(seg(nt, 3.0, 3.45)));
  const c = Math.max(val(S.tw.chip, now), S.notice ? noticeC : 0);
  const chipHW = S.chipHW;
  const chip: Chip = {
    kind: "status",
    text: S.chipText,
    dots: S.chipText === CONTENT.chip,
    c,
    on: c > 0.002,
    cx: lerp(left + HH + 8, FIELD.left + chipHW, c),
    cy: lerp(MID - 28, CHIP_Y, c),
    hw: lerp(30, chipHW, clamp(c, 0, 1.04)),
    hh: lerp(22, 29, clamp(c)),
    k: 40 * (1 - sstep(0.72, 1, c)),
  };

  // attachments: a row of chips that bud off the top of the field, to the right of the status chip
  const chips: Chip[] = [chip];
  const vis = val(S.tw.text, now);
  const x0 = FIELD.left + clamp(c) * (2 * chipHW + 12);
  const pill = (a: number, xl: number, pw: number): Pill => ({
    c: a,
    on: a > 0.002,
    cx: xl + pw / 2,
    cy: lerp(MID - 28, CHIP_Y, a),
    hw: lerp(Math.min(26, pw / 2), pw / 2, clamp(a, 0, 1.04)),
    hh: lerp(20, 29, clamp(a)),
    k: 40 * (1 - sstep(0.72, 1, a)),
  });
  for (const f of S.files) {
    const a = val(f.a, now) * vis;
    if (a > 0.002 && chips.length < 6) chips.push({ kind: "file", f, w: f.w, ...pill(a, x0 + val(f.off, now), f.w) });
  }
  const ma = val(S.tw.more, now) * vis;
  if (ma > 0.002 && chips.length < 6) {
    chips.push({ kind: "more", text: S.moreLabel, w: M.moreW, ...pill(ma, x0 + val(S.tw.moreOff, now), M.moreW) });
  }

  return {
    open,
    press,
    field,
    left,
    right,
    btn,
    chip,
    chips,
    orb: { x: left + HH * press, y: MID, r: LAYOUT.orbR * press },
    zoom,
  };
}

/** What is under a point, in component pixels. */
export function hit(S: State, G: Geom, x: number, y: number): Target | null {
  for (let i = 0; i < 3; i++) {
    const b = G.btn[i];
    if (b.b > 0.6 && Math.hypot(x - b.cx, y - b.cy) < b.r + 4) return i === 2 && !sendable(S) ? null : BTN_ID[i];
  }
  const f = G.field;
  if (Math.abs(y - f.cy) < f.hh + 4 && x > f.cx - f.hw - 4 && x < f.cx + f.hw + 4) return S.phase === "open" ? "field" : "pill";
  return null;
}

/** Is the point on one of the chips? */
export const onChip = (G: Geom, x: number, y: number): boolean =>
  G.chips.some((c) => c.on && Math.abs(x - c.cx) < c.hw && Math.abs(y - c.cy) < c.hh);

/** Loose bounds of the whole component: moving the pointer here hands control to the person. */
export function nearComponent(G: Geom, x: number, y: number): boolean {
  const r = G.btn.reduce((m, b) => (b.on ? Math.max(m, b.cx + b.r) : m), G.right);
  const top = G.chips.some((c) => c.on) ? CHIP_Y - 29 : G.field.cy - G.field.hh;
  return x > G.left - 40 && x < r + 40 && y > top - 40 && y < G.field.cy + G.field.hh + 40;
}

/* ── renderer ── */

const UNIFORMS = [
  "uRes", "uT", "uMask", "uMaskRect", "uField", "uBtn", "uChip", "uChipK", "uTilt", "uAim", "uSheen", "uInk",
  "uSwirl", "uPulse", "uWipe", "uOrb", "uOrbAct", "uOrbRot", "uZoom", "uSpan", "uScene", "uCenter", "uFlat",
  "cBg", "cLight", "cShade", "cInk", "cSec", "cPink", "cYel", "cCyan",
] as const;

export interface Renderer {
  /**
   * Draw one frame.
   * @param now   clock of the transitions
   * @param pt    clock of the ambient motion (glint, drifting spark); equals `now` in the demo
   * @param aim   where the pointer is, -1..1, already scaled by how much the glass follows it
   * @param level loudness of the microphone, 0..1
   */
  draw(S: State, now: number, pt: number, aim: [number, number], level: number): Geom;
  /** Set the backing-store scale: canvas pixels per view pixel. */
  setScale(rs: number): void;
  /** Tell how much of the view's width is on screen, in view pixels: the camera keeps the glass inside it. */
  setVisible(width: number): void;
  dispose(): void;
}

const R = (a: number) => `rgb(${Math.round(255 * clamp(a))},0,0)`;
const G_ = (a: number) => `rgb(0,${Math.round(255 * clamp(a))},0)`;
const B = (a: number) => `rgb(0,0,${Math.round(255 * clamp(a))})`;

export function createRenderer(canvas: HTMLCanvasElement, tokens: Tokens, M: Metrics, view: View): Renderer {
  const ctx = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!ctx) throw new Error("WebGL is not available");
  const gl: WebGLRenderingContext = ctx;

  const compile = (type: number, src: string): WebGLShader => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("Cannot create shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "Shader error");
    return sh;
  };
  const program = gl.createProgram();
  if (!program) throw new Error("Cannot create program");
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Link error");
  gl.useProgram(program);

  // one triangle covering the view
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  UNIFORMS.forEach((name) => {
    U[name] = gl.getUniformLocation(program, name);
  });

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.uMask, 0);

  // palette from tokens.css; the view is fixed for the life of the renderer
  gl.uniform3fv(U.cBg, tokens.bg);
  gl.uniform3fv(U.cLight, tokens.light);
  gl.uniform3fv(U.cShade, tokens.shade);
  gl.uniform3fv(U.cInk, tokens.ink);
  gl.uniform3fv(U.cSec, tokens.ink2);
  gl.uniform3fv(U.cPink, tokens.spec[0]);
  gl.uniform3fv(U.cYel, tokens.spec[1]);
  gl.uniform3fv(U.cCyan, tokens.spec[2]);
  gl.uniform2f(U.uScene, view.width, view.height);
  gl.uniform2f(U.uCenter, view.width / 2, view.height / 2);
  gl.uniform1f(U.uFlat, view.flat ? 1 : 0);

  // Text and icons go into a small canvas and reach the shader as a texture, so the glass can bend them.
  // Channels: R = primary ink, G = secondary ink, B = the send icon.
  const mask = document.createElement("canvas");
  const mx = mask.getContext("2d")!;
  const ghostCv = document.createElement("canvas");
  const gx = ghostCv.getContext("2d")!;
  let ms = 1;
  let half = view.width / 2; // half of the visible width of the view

  const size = tokens.textSize;
  const baseline = MID + size * 0.359375; // centres capitals on the axis of the field
  const chipDrop = tokens.chipSize * (8.5 / 24);
  const btnData = new Float32Array(12);
  const chipData = new Float32Array(24);
  const chipK = new Float32Array(6);

  function drawMask(S: State, G: Geom, now: number, pt: number, level: number): void {
    mx.setTransform(1, 0, 0, 1, 0, 0);
    mx.globalCompositeOperation = "source-over";
    mx.fillStyle = "#000";
    mx.fillRect(0, 0, mask.width, mask.height);
    mx.setTransform(ms, 0, 0, ms, -RECT.x * ms, -RECT.y * ms);
    mx.globalCompositeOperation = "lighter";
    mx.textBaseline = "alphabetic";
    mx.lineCap = "round";
    mx.lineJoin = "round";
    const tx = G.left + LAYOUT.textDx;
    const avail = Math.max(0, G.right - LAYOUT.textPadRight - tx);

    // label / placeholder: primary → secondary colour
    const labelA = val(S.tw.label, now);
    const sec = sstep(0.15, 0.9, G.open);
    if (labelA > 0.003) {
      mx.font = tokens.font;
      mx.fillStyle = `rgb(${Math.round(255 * labelA * (1 - sec))},${Math.round(255 * labelA * sec)},0)`;
      mx.fillText(CONTENT.label, tx, baseline);
    }

    // the prompt: clipped to the field, scrolled like the real input, with selection and caret
    const textA = val(S.tw.text, now);
    if (textA > 0.003) {
      mx.save();
      mx.beginPath();
      mx.rect(tx - 8, RECT.y, avail + 14, RECT.h);
      mx.clip();
      mx.font = tokens.font;
      if (S.value) {
        if (S.focused && S.selA !== S.selB) {
          const a = mx.measureText(S.value.slice(0, S.selA)).width;
          const b = mx.measureText(S.value.slice(0, S.selB)).width;
          mx.fillStyle = G_(0.24 * textA);
          mx.fillRect(tx + a - S.scroll, MID - size * 0.65625, b - a, size * 1.3125);
        }
        mx.fillStyle = R(textA);
        mx.fillText(S.value, tx - S.scroll, baseline);
      }
      const idle = now - S.lastType;
      const washing = S.ghost !== null && now - S.ghost.t < 1.5;
      if (S.focused && !washing && G.open > 0.96 && (idle < 0.5 || idle % 1.1 < 0.6)) {
        const cw = S.caret > 0 ? mx.measureText(S.value.slice(0, S.caret)).width + 2 : -4;
        mx.fillStyle = R(textA);
        mx.fillRect(tx + cw - S.scroll, MID - size * 0.625, 2.6, size * 1.25);
      }
      mx.restore();
    }

    // the prompt that was just sent: the pulse washes it away from the send button outwards
    if (S.ghost && now - S.ghost.t < 1.5 && motion.dur === 1) {
      const pp = seg(now - S.ghost.t, 0.43, 1.48);
      const wr = 1180 * (1 - Math.pow(1 - pp, 2)) - 10;
      gx.setTransform(1, 0, 0, 1, 0, 0);
      gx.globalCompositeOperation = "source-over";
      gx.clearRect(0, 0, ghostCv.width, ghostCv.height);
      gx.setTransform(ms, 0, 0, ms, -RECT.x * ms, -RECT.y * ms);
      gx.save();
      gx.beginPath();
      gx.rect(tx - 8, RECT.y, avail + 14, RECT.h);
      gx.clip();
      gx.font = tokens.font;
      gx.textBaseline = "alphabetic";
      gx.fillStyle = "#f00";
      gx.fillText(S.ghost.text, tx - S.ghost.scroll, baseline);
      gx.restore();
      if (pp > 0) {
        const g = gx.createRadialGradient(BTN.x[2], MID, Math.max(0, wr - 26), BTN.x[2], MID, Math.max(1, wr + 26));
        [0, 0.25, 0.5, 0.75, 1].forEach((k) => g.addColorStop(k, `rgba(0,0,0,${(k * k * (3 - 2 * k)).toFixed(3)})`));
        gx.globalCompositeOperation = "destination-in";
        gx.fillStyle = g;
        gx.fillRect(RECT.x, RECT.y, RECT.w, RECT.h);
      }
      mx.save();
      mx.setTransform(1, 0, 0, 1, 0, 0);
      mx.drawImage(ghostCv, 0, 0);
      mx.restore();
    }

    // icons: attach (plus), voice (bars), send (arrow)
    const voice = val(S.tw.voice, now);
    G.btn.forEach((b, i) => {
      const a = sstep(0.55, 1, b.b);
      if (a < 0.003) return;
      const k = b.r / BTN.r;
      mx.save();
      mx.translate(b.cx, b.cy);
      mx.scale(k, k);
      mx.lineWidth = 4.6;
      mx.strokeStyle = i === 2 ? B(a) : R(a * 0.92);
      mx.beginPath();
      if (i === 0) {
        mx.rotate(val(S.tw.attach, now)); // each press turns the plus a quarter
        mx.moveTo(-13, 0);
        mx.lineTo(13, 0);
        mx.moveTo(0, -13);
        mx.lineTo(0, 13);
      }
      if (i === 1) {
        [5, 11, 15, 11, 5].forEach((h, j) => {
          const ph = Math.abs(j - 2) * 1.3;
          const calm = 0.16 * Math.sin(TAU * pt * (6 / T) + ph);
          const loud = (0.2 + 0.42 * Math.sin(TAU * pt * (18 / T) + ph * 1.7)) * (0.45 + 1.5 * level) + 0.75 * level;
          const hh = h * (1 + lerp(calm, loud, voice)); // while dictating the bars follow the microphone
          const x = (j - 2) * 8.5;
          mx.moveTo(x, -hh);
          mx.lineTo(x, hh);
        });
      }
      if (i === 2) {
        mx.moveTo(0, 13);
        mx.lineTo(0, -12);
        mx.moveTo(-11, -2);
        mx.lineTo(0, -13);
        mx.lineTo(11, -2);
      }
      mx.stroke();
      mx.restore();
    });

    // chips: status (three dots + text), attached files (glyph + name + ×), "+N"
    for (const ch of G.chips) {
      const a = sstep(0.72, 1, ch.c);
      if (a < 0.003) continue;
      const x0 = ch.cx - ch.hw;
      const y = ch.cy;
      mx.font = tokens.fontChip;
      if (ch.kind === "status") {
        if (ch.dots) {
          for (let j = 0; j < 3; j++) {
            const ph = 0.5 + 0.5 * Math.sin(TAU * pt * (12 / T) - j * 1.1);
            mx.fillStyle = R(a * (0.35 + 0.65 * ph));
            mx.beginPath();
            mx.arc(x0 + 32 + j * 15, y, 3.6 + 1.4 * ph, 0, TAU);
            mx.fill();
          }
        }
        mx.fillStyle = R(a);
        mx.fillText(ch.text, x0 + (ch.dots ? 76 : 30), y + chipDrop);
      } else if (ch.kind === "file") {
        const gl0 = x0 + 22;
        mx.lineWidth = 2.3;
        mx.strokeStyle = R(a * 0.9);
        mx.beginPath(); // a sheet with a folded corner
        mx.moveTo(gl0, y - 9);
        mx.lineTo(gl0 + 8, y - 9);
        mx.lineTo(gl0 + 13, y - 4);
        mx.lineTo(gl0 + 13, y + 9);
        mx.lineTo(gl0, y + 9);
        mx.closePath();
        mx.moveTo(gl0 + 8, y - 9);
        mx.lineTo(gl0 + 8, y - 4);
        mx.lineTo(gl0 + 13, y - 4);
        mx.stroke();
        mx.fillStyle = R(a);
        mx.fillText(ch.f.label, x0 + 46, y + chipDrop);
        const cxr = x0 + ch.w - 27; // remove
        mx.lineWidth = 2.4;
        mx.strokeStyle = G_(a);
        mx.beginPath();
        mx.moveTo(cxr - 5.5, y - 5.5);
        mx.lineTo(cxr + 5.5, y + 5.5);
        mx.moveTo(cxr + 5.5, y - 5.5);
        mx.lineTo(cxr - 5.5, y + 5.5);
        mx.stroke();
      } else {
        mx.fillStyle = G_(a);
        mx.fillText(ch.text, x0 + 22, y + chipDrop);
      }
    }
  }

  return {
    setScale(rs) {
      canvas.width = view.width * rs;
      canvas.height = view.height * rs;
      // the camera may zoom in, so the text is drawn finer than the view
      ms = Math.min(rs * 1.5, 3);
      mask.width = ghostCv.width = Math.round(RECT.w * ms);
      mask.height = ghostCv.height = Math.round(RECT.h * ms);
    },

    setVisible(width) {
      half = width / 2;
    },

    draw(S, now, ptIn, aim, level) {
      const still = motion.dur < 1; // reduced motion: no pulse, no ambient motion
      const pt = still ? 0 : ptIn;
      const G = geom(S, now, M, view, half);
      drawMask(S, G, now, pt, level);
      const tau = still ? 1e9 : now - S.tSubmit;
      const pp = seg(tau, 0.43, 1.48);
      // a glint sweeps along the rim twice per demo loop
      const sheen = still ? -2000 : lerp(-260, 1560, seg(((pt % 7) + 7) % 7, 0.15, 2.05));

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uT, ((pt % T) + T) % T);
      gl.uniform4f(U.uMaskRect, RECT.x, RECT.y, RECT.w, RECT.h);
      gl.uniform4f(U.uField, G.field.cx, G.field.cy, G.field.hw, G.field.hh);
      G.btn.forEach((b, i) => btnData.set([b.cx, b.cy, b.on ? b.r : 0, b.k], i * 4));
      gl.uniform4fv(U.uBtn, btnData);
      chipData.fill(0);
      chipK.fill(0);
      G.chips.forEach((c, i) => {
        chipData.set([c.cx, c.cy, c.on ? c.hw : 0, c.hh], i * 4);
        chipK[i] = c.on ? c.k : 0;
      });
      gl.uniform4fv(U.uChip, chipData);
      gl.uniform1fv(U.uChipK, chipK);
      gl.uniform2f(U.uTilt, aim[0] * 0.27, -aim[1] * 0.27);
      gl.uniform2f(U.uAim, aim[0], aim[1]);
      gl.uniform1f(U.uSheen, sheen);
      gl.uniform1f(U.uInk, val(S.tw.ink, now));
      // send: the liquid swirls, then unwinds once it has drained
      gl.uniform1f(U.uSwirl, 0.5 * Math.sin((TAU * pt) / 3.5) + 10 * eio(seg(tau, -0.05, 1.38)) * (1 - sstep(1.6, 2.4, tau)));
      // … and leaves as a pulse that runs through the glass
      const amp = pp > 0 && pp < 1 ? sstep(0, 0.08, pp) * Math.pow(1 - pp, 1.3) : 0;
      gl.uniform4f(U.uPulse, BTN.x[2], MID, 1180 * (1 - Math.pow(1 - pp, 2)), amp);
      gl.uniform1f(U.uWipe, -1);
      gl.uniform3f(U.uOrb, G.orb.x, G.orb.y, G.orb.r);
      // the spark wakes while working or listening
      gl.uniform1f(U.uOrbAct, Math.max(val(S.tw.orbAct, now), val(S.tw.voice, now)));
      gl.uniform1f(U.uOrbRot, Math.PI * (pt / T) + Math.PI * 3 * eio(seg(tau, 0.78, 3.53)));
      gl.uniform1f(U.uZoom, G.zoom);
      const span = G.btn.reduce((m, b) => (b.on ? Math.max(m, b.cx + b.r) : m), G.right);
      gl.uniform2f(U.uSpan, G.left, span);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return G;
    },

    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
