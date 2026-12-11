// The state machine of the component.
//
// One component, two sources of events: a person (mouse, touch, keyboard) and the demo.
// The picture is a function of the state and of the time since each transition.
// Every animated value is a tween that restarts from wherever it is, so any transition can be interrupted.

import { CONTENT, FOLLOW, LIMITS } from "../content";
import { EASE, clamp } from "./math";
import type { Ease } from "./math";

/** Global motion settings. The engine switches them off under prefers-reduced-motion. */
export const motion = {
  /** Multiplier of every duration and delay. */
  dur: 1,
  /** How far the glass follows the pointer. */
  follow: FOLLOW,
};

/* ── tweens ── */

export interface Tween {
  from: number;
  to: number;
  t0: number;
  dur: number;
  e: Ease;
}
export const tween = (v: number): Tween => ({ from: v, to: v, t0: 0, dur: 0, e: "lin" });

/** Value of a tween at time `now`. */
export const val = (w: Tween, now: number): number => {
  if (now <= w.t0) return w.from;
  const x = w.dur <= 0 ? 1 : Math.min(1, (now - w.t0) / w.dur);
  return w.from + (w.to - w.from) * EASE[w.e](x);
};

/** Retarget a tween from its current value. */
export const go = (w: Tween, now: number, to: number, dur: number, e: Ease, delay = 0): void => {
  w.from = val(w, now);
  w.to = to;
  w.t0 = now + delay * motion.dur;
  w.dur = dur * motion.dur;
  w.e = e;
};

/* ── state ── */

/** Things that react to being pressed. */
export type Pressable = "pill" | "attach" | "voice" | "send";
/** Things the pointer can be over. */
export type Target = Pressable | "field";
export const PRESSABLE: readonly Pressable[] = ["pill", "attach", "voice", "send"];
const isPressable = (t: Target | null): t is Pressable => t !== null && t !== "field";

export interface FileChip {
  id: number;
  name: string;
  /** Name shortened to fit the chip. */
  label: string;
  /** Width of the chip. */
  w: number;
  /** 0 = inside the field, 1 = in the row. */
  a: Tween;
  /** Offset from the start of the row. */
  off: Tween;
  shown: boolean | undefined;
  dead: boolean;
  deadAt: number;
}

export interface State {
  phase: "closed" | "open";
  value: string;
  caret: number;
  selA: number;
  selB: number;
  scroll: number;
  focused: boolean;
  /** Time of the last keystroke: the caret stays solid right after it. */
  lastType: number;
  status: "idle" | "working";
  /** The prompt that was just sent; the pulse washes it away. */
  ghost: { text: string; scroll: number; t: number } | null;
  /** What the last submit carried, until the host picks it up. */
  sent: { text: string; files: number[] } | null;
  tSubmit: number;
  voice: boolean;
  files: FileChip[];
  more: number;
  moreLabel: string;
  /** Short message in the status chip. */
  notice: { text: string; hw: number; t: number } | null;
  chipText: string;
  chipHW: number;
  /** Half width of the status chip with its default text. */
  statusHW: number;
  inside: boolean;
  over: Target | null;
  down: Target | null;
  /** Presses that came from the keyboard: time of each. */
  imp: Record<Pressable, number>;
  tw: {
    open: Tween;
    /** Camera: 0 = framed on the closed pill, 1 = pulled back for the open field. */
    cam: Tween;
    chip: Tween;
    text: Tween;
    b: [Tween, Tween, Tween];
    press: Record<Pressable, Tween>;
    hover: Record<Pressable, Tween>;
    ink: Tween;
    label: Tween;
    gain: Tween;
    orbAct: Tween;
    voice: Tween;
    attach: Tween;
    more: Tween;
    moreOff: Tween;
  };
}

/** A file as the machine sees it: the real File stays with the input layer. */
export interface FileInfo {
  id: number;
  name: string;
  label: string;
  w: number;
}

export type Action =
  | { type: "enter" }
  | { type: "leave" }
  | { type: "over"; target: Target | null }
  | { type: "down"; target: Target | null }
  | { type: "up" }
  | { type: "click"; target: Target | null; kbd?: boolean }
  | { type: "input"; value: string }
  | { type: "attach"; files: FileInfo[] }
  | { type: "detach"; id: number }
  | { type: "voice"; on: boolean }
  | { type: "notice"; text: string; hw: number }
  | { type: "key"; key: "Escape" | "Enter" }
  | { type: "focus"; on: boolean }
  | { type: "done" }
  | { type: "reset" };

const each = (): Record<Pressable, Tween> => ({ pill: tween(0), attach: tween(0), voice: tween(0), send: tween(0) });

/** @param statusHW half width of the status chip with its default text */
export function initialState(statusHW: number): State {
  return {
    phase: "closed",
    value: "",
    caret: 0,
    selA: 0,
    selB: 0,
    scroll: 0,
    focused: false,
    lastType: -1e9,
    status: "idle",
    ghost: null,
    sent: null,
    tSubmit: -1e9,
    voice: false,
    files: [],
    more: 0,
    moreLabel: "",
    notice: null,
    chipText: CONTENT.chip,
    chipHW: statusHW,
    statusHW,
    inside: false,
    over: null,
    down: null,
    imp: { pill: -1e9, attach: -1e9, voice: -1e9, send: -1e9 },
    tw: {
      open: tween(0),
      cam: tween(0),
      chip: tween(0),
      text: tween(0),
      b: [tween(0), tween(0), tween(0)],
      press: each(),
      hover: each(),
      ink: tween(0),
      label: tween(1),
      gain: tween(0),
      orbAct: tween(0),
      voice: tween(0),
      attach: tween(0),
      more: tween(0),
      moreOff: tween(0),
    },
  };
}

/* ── transitions ── */

/** There is something to send: text or at least one file. */
export const sendable = (S: State): boolean => S.value.trim().length > 0 || S.files.some((f) => !f.dead);

// The glass follows the pointer; it calms down while the pointer is on a control.
function setGain(S: State, now: number): void {
  const to = !S.inside ? 0 : S.over ? motion.follow * 0.3 : motion.follow;
  const cur = S.tw.gain.to;
  if (to === cur) return;
  go(S.tw.gain, now, to, !S.inside ? 1.0 : to < cur ? 0.5 : cur === 0 ? 0.85 : 0.7, "ss");
}

function setHover(S: State, now: number): void {
  for (const k of PRESSABLE) {
    const on = S.over === k ? 1 : 0;
    if (S.tw.hover[k].to !== on) go(S.tw.hover[k], now, on, 0.18, "eio");
  }
}

// Send fills with dark liquid as soon as there is something to send.
function refreshInk(S: State, now: number, was: boolean): void {
  const is = sendable(S) && S.phase === "open";
  if (is && !was) go(S.tw.ink, now, 1, 0.8, "eio", 0.12);
  if (!is && was) go(S.tw.ink, now, 0, 0.5, "eio");
}

function setValue(S: State, v: string, now: number): void {
  const had = S.value.length > 0;
  const has = v.length > 0;
  const was = sendable(S);
  S.value = v;
  S.caret = S.selA = S.selB = v.length;
  S.lastType = now;
  if (has && !had) go(S.tw.label, now, 0, 0.08, "lin");
  if (!has && had) go(S.tw.label, now, 1, 0.3, "eio");
  refreshInk(S, now, was);
}

// Attachments sit in a row of glass chips above the field.
function layoutFiles(S: State, now: number): void {
  let off = 0;
  let n = 0;
  let fresh = 0;
  for (const f of S.files) {
    if (f.dead) continue;
    const shown = n < LIMITS.shownFiles;
    if (shown) {
      if (f.shown === undefined) f.off = tween(off);
      else if (f.off.to !== off) go(f.off, now, off, 0.35, "eio", 0.08);
      off += f.w + 12;
    }
    if (f.shown !== shown) {
      if (shown) go(f.a, now, 1, 0.6, "back", f.shown === undefined ? 0.07 * fresh++ : 0);
      else go(f.a, now, 0, 0.25, "eio");
      if (f.shown === undefined && !shown) f.off = tween(off);
      f.shown = shown;
    }
    n++;
  }
  const more = Math.max(0, n - LIMITS.shownFiles);
  if (more > 0) S.moreLabel = "+" + more;
  if (more > 0 !== S.more > 0) go(S.tw.more, now, more > 0 ? 1 : 0, more > 0 ? 0.5 : 0.25, more > 0 ? "back" : "eio");
  if (S.tw.moreOff.to !== off) go(S.tw.moreOff, now, off, S.more > 0 ? 0.35 : 0, "eio");
  S.more = more;
}

function attach(S: State, list: FileInfo[], now: number): void {
  const was = sendable(S);
  for (const f of list) {
    if (S.files.filter((x) => !x.dead).length >= LIMITS.maxFiles) break;
    S.files.push({ ...f, a: tween(0), off: tween(0), shown: undefined, dead: false, deadAt: 0 });
  }
  layoutFiles(S, now);
  refreshInk(S, now, was);
}

function detach(S: State, id: number, now: number): void {
  const f = S.files.find((x) => x.id === id && !x.dead);
  if (!f) return;
  const was = sendable(S);
  f.dead = true;
  f.deadAt = now + 0.35;
  go(f.a, now, 0, 0.3, "eio");
  layoutFiles(S, now);
  refreshInk(S, now, was);
}

function open(S: State, now: number): void {
  if (S.phase === "open") return;
  S.phase = "open";
  S.focused = true;
  S.lastType = now;
  go(S.tw.open, now, 1, 1.07, "spring", 0.01);
  go(S.tw.cam, now, 1, 1.08, "eout"); // the camera leads: it is already back when the field reaches its full width
  go(S.tw.text, now, 1, 0.25, "eio", 0.2);
  S.tw.b.forEach((w, i) => go(w, now, 1, 0.7, "back", 0.48 + 0.13 * i)); // the buttons bud off one after another
  if (S.value) go(S.tw.label, now, 0, 0.12, "lin");
  if (sendable(S)) go(S.tw.ink, now, 1, 0.8, "eio", 0.6);
}

function close(S: State, now: number): void {
  if (S.phase === "closed") return;
  S.phase = "closed";
  S.focused = false;
  S.status = "idle";
  S.voice = false;
  // fold in order: chip, buttons, field. Whatever is not out yet does not make the rest wait.
  const chipV = clamp(val(S.tw.chip, now));
  const bMax = clamp(Math.max(...S.tw.b.map((w) => val(w, now))));
  go(S.tw.chip, now, 0, 0.48, "eio");
  S.tw.b.forEach((w, i) => go(w, now, 0, 0.5, "eio", 0.16 * chipV + 0.07 * (2 - i)));
  go(S.tw.open, now, 0, 0.8, "eio", (0.37 + 0.16 * chipV) * bMax);
  go(S.tw.cam, now, 0, 1.2, "eio", (0.17 + 0.16 * chipV) * bMax);
  go(S.tw.text, now, 0, 0.15, "eio");
  go(S.tw.label, now, 1, 0.3, "eio", 0.1);
  go(S.tw.ink, now, 0, 0.4, "eio");
  go(S.tw.orbAct, now, 0, 0.5, "ss");
  go(S.tw.voice, now, 0, 0.3, "eio");
}

function submit(S: State, now: number): boolean {
  if (S.phase !== "open" || !sendable(S)) return false;
  S.sent = { text: S.value, files: S.files.filter((f) => !f.dead).map((f) => f.id) };
  S.ghost = S.value ? { text: S.value, scroll: S.scroll, t: now } : null;
  for (const f of S.files) {
    if (f.dead) continue;
    f.dead = true; // files leave with the pulse
    f.deadAt = now + 0.8;
    go(f.a, now, 0, 0.4, "eio", 0.35);
  }
  layoutFiles(S, now);
  S.notice = null;
  S.chipText = CONTENT.chip;
  S.chipHW = S.statusHW;
  if (S.voice) {
    S.voice = false;
    go(S.tw.voice, now, 0, 0.3, "eio");
  }
  S.value = "";
  S.caret = S.selA = S.selB = 0;
  S.scroll = 0;
  S.tSubmit = now;
  S.status = "working";
  S.focused = true;
  S.lastType = now;
  go(S.tw.ink, now, 0, 0.8, "eio", 0.58); // the liquid leaves as the pulse
  go(S.tw.label, now, 1, 0.43, "ss", 1.45); // the placeholder returns once the text is washed away
  go(S.tw.chip, now, 1, 0.7, "back", 1.18);
  go(S.tw.orbAct, now, 1, 0.55, "ss", 0.78);
  return true;
}

/** The only way the state changes. */
export function dispatch(S: State, ev: Action, now: number): void {
  if (S.files.length) S.files = S.files.filter((f) => !(f.dead && now > f.deadAt));
  switch (ev.type) {
    case "enter":
      S.inside = true;
      setGain(S, now);
      break;
    case "leave":
      S.inside = false;
      S.over = null;
      setGain(S, now);
      setHover(S, now);
      break;
    case "over":
      S.over = ev.target;
      setGain(S, now);
      setHover(S, now);
      break;
    case "down":
      S.down = ev.target;
      if (isPressable(ev.target)) go(S.tw.press[ev.target], now, 1, 0.09, "eout");
      break;
    case "up":
      if (isPressable(S.down)) go(S.tw.press[S.down], now, 0, 0.33, "eio");
      S.down = null;
      break;
    case "click":
      if (ev.kbd && isPressable(ev.target)) S.imp[ev.target] = now;
      if (ev.target === "pill") open(S, now);
      else if (ev.target === "field") {
        S.focused = true;
        S.lastType = now;
      } else if (ev.target === "attach") go(S.tw.attach, now, S.tw.attach.to + Math.PI / 2, 0.45, "back");
      else if (ev.target === "voice") {
        S.voice = !S.voice;
        go(S.tw.voice, now, S.voice ? 1 : 0, 0.35, "eio");
      } else if (ev.target === "send") submit(S, now);
      else close(S, now); // a click outside
      break;
    case "input":
      if (S.phase === "open") setValue(S, ev.value, now);
      break;
    case "attach":
      if (S.phase === "closed") open(S, now);
      attach(S, ev.files, now);
      break;
    case "detach":
      detach(S, ev.id, now);
      break;
    case "voice":
      if (S.voice !== ev.on && (S.phase === "open" || !ev.on)) {
        S.voice = ev.on;
        go(S.tw.voice, now, ev.on ? 1 : 0, 0.35, "eio");
      }
      break;
    case "notice":
      S.notice = { text: ev.text, hw: ev.hw, t: now };
      if (S.status !== "working") {
        S.chipText = ev.text;
        S.chipHW = ev.hw;
      }
      break;
    case "key":
      if (ev.key === "Escape") close(S, now);
      if (ev.key === "Enter") {
        S.imp.send = now;
        submit(S, now);
      }
      break;
    case "focus":
      S.focused = ev.on && S.phase === "open";
      S.lastType = now;
      break;
    case "done": // the host says the work is finished: the status chip goes away
      if (S.status === "working") {
        S.status = "idle";
        go(S.tw.chip, now, 0, 0.48, "eio");
        go(S.tw.orbAct, now, 0, 0.5, "ss");
      }
      break;
    case "reset":
      close(S, now);
      if (S.value) setValue(S, "", now);
      S.files.forEach((f) => {
        f.dead = true;
        f.deadAt = now;
      });
      S.more = 0;
      S.tw.more = tween(0);
      break;
  }
}
