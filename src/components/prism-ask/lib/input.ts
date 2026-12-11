// A person: mouse, touch, keyboard, files and voice → events of the state machine.

import { CONTENT, LAYOUT, LIMITS } from "../content";
import { clamp } from "./math";
import { hit, nearComponent, onChip, textWidth } from "./render";
import type { Geom } from "./render";
import type { Action, FileInfo, State } from "./state";

export interface Controls {
  /** The box that receives pointer events: the whole component. */
  root: HTMLElement;
  pill: HTMLButtonElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  /** Attach, voice, send. */
  btn: [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
  /** Remove buttons of the file chips. */
  rm: HTMLButtonElement[];
  file: HTMLInputElement;
}

export interface Submitted {
  text: string;
  files: File[];
}

/** What the input layer needs from the engine. */
export interface InputHost {
  els: Controls;
  /** Canvas font of the chips, to size file names. */
  fontChip: string;
  /** The component fills the page (demo scene): Esc works wherever the focus is. */
  stage: boolean;
  /** True while the demo plays. */
  inDemo(): boolean;
  /** Stop the demo and hand control to the person. Does nothing outside the demo. */
  takeOver(): void;
  /** Space and R belong to the demo while it plays. Returns true when the key was used. */
  demoKey(code: string): boolean;
  /** Send an event of the person to the machine. */
  act(ev: Action): void;
  /** The person did something: the idle timer starts over. */
  touch(): void;
  /** State while a person is in control. */
  state(): State;
  /** Geometry of the last frame. */
  geom(): Geom | null;
  /** Client coordinates → component pixels. */
  toComponent(clientX: number, clientY: number): { x: number; y: number };
  /** Where the glass should lean, -1..1. */
  aim(x: number, y: number): void;
  onSubmit(payload: Submitted): void;
  onChange(text: string): void;
  onFilesChange(files: File[]): void;
}

export interface Input {
  /** Keep the microphone in step with the state: it may be switched off by Esc, by sending, by a reset. */
  syncVoice(): void;
  /** Loudness of the microphone, 0..1, smoothed. */
  level(dt: number): number;
  /** Open the field from code and put the caret in it. */
  focusField(): void;
  /** Forget the attached files (after a reset). */
  clearFiles(): void;
  /** For tests: the microphone as the input layer sees it. */
  mic: { on: boolean; stream: MediaStream | null; level: number };
  dispose(): void;
}

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecognitionCtor = new () => Recognition;

export function bindInput(host: InputHost): Input {
  const { root, pill, form, input, btn, rm, file } = host.els;
  const off: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(
    el: HTMLElement | Window | Document,
    type: K,
    fn: (e: HTMLElementEventMap[K]) => void,
    capture = false,
  ) => {
    el.addEventListener(type, fn as EventListener, capture);
    off.push(() => el.removeEventListener(type, fn as EventListener, capture));
  };

  let lastDownAt = -1e9;
  let lastPointer = "mouse";
  const store = new Map<number, File>(); // the real files behind the chips
  let fileSeq = 0;

  const focusField = () => {
    pill.hidden = true;
    pill.setAttribute("aria-expanded", "true");
    form.inert = false;
    input.focus({ preventScroll: true });
  };
  const attached = () => host.state().files.filter((f) => !f.dead).map((f) => store.get(f.id)).filter((f): f is File => !!f);

  /* ── pointer ── */

  const track = (e: PointerEvent) => {
    host.touch();
    const p = host.toComponent(e.clientX, e.clientY);
    host.aim(clamp((p.x - LAYOUT.mid) / 430, -1, 1), clamp((p.y - LAYOUT.mid) / 430, -1, 1));
    const S = host.state();
    const G = host.geom();
    if (!S.inside) host.act({ type: "enter" });
    const target = G ? hit(S, G, p.x, p.y) : null;
    if (target !== S.over) host.act({ type: "over", target });
    return target;
  };

  on(root, "pointermove", (e) => {
    if (host.inDemo()) {
      const p = host.toComponent(e.clientX, e.clientY);
      const G = host.geom();
      if (!G || !nearComponent(G, p.x, p.y)) return; // moving elsewhere does not interrupt the demo
      host.takeOver();
    }
    track(e);
  });
  on(
    root,
    "pointerdown",
    (e) => {
      host.takeOver();
      lastDownAt = performance.now();
      lastPointer = e.pointerType || "mouse";
      host.act({ type: "down", target: track(e) });
    },
    true,
  );
  on(window, "pointerup", (e) => {
    if (host.inDemo()) return;
    host.act({ type: "up" });
    if (e.pointerType !== "mouse") host.act({ type: "leave" }); // a lifted finger no longer points anywhere
  });
  on(window, "pointercancel", () => {
    if (host.inDemo()) return;
    host.act({ type: "up" });
    host.act({ type: "leave" });
  });
  on(root, "pointerleave", () => {
    if (!host.inDemo()) host.act({ type: "leave" });
  });

  /* ── activation: it comes from the real elements, so mouse, touch, Enter and Space all arrive the same way ── */

  on(pill, "click", (e) => {
    host.takeOver();
    host.act({ type: "click", target: "pill", kbd: e.detail === 0 });
    focusField();
  });
  on(form, "submit", (e) => {
    e.preventDefault();
    host.takeOver();
    host.act({ type: "click", target: "send", kbd: performance.now() - lastDownAt > 600 });
    const S = host.state();
    if (S.sent) {
      const files = S.sent.files.map((id) => store.get(id)).filter((f): f is File => !!f);
      S.sent.files.forEach((id) => store.delete(id));
      host.onSubmit({ text: S.sent.text, files });
      host.onChange("");
      if (files.length) host.onFilesChange([]);
      S.sent = null;
    }
    input.value = "";
    input.focus({ preventScroll: true });
    syncVoice();
  });
  on(input, "input", () => {
    host.takeOver();
    host.act({ type: "input", value: input.value });
    host.onChange(input.value);
  });
  on(input, "focus", () => {
    if (!host.inDemo()) host.act({ type: "click", target: "field" });
  });
  on(input, "blur", () => {
    if (!host.inDemo()) host.act({ type: "focus", on: false });
  });

  // a click on anything that is not a control: outside
  on(document, "click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    const inside = !!t && root.contains(t);
    if (inside && t.closest("button, input")) return;
    if (inside) {
      const p = host.toComponent(e.clientX, e.clientY);
      const G = host.geom();
      if (G && onChip(G, p.x, p.y)) return;
      host.takeOver();
    }
    if (!host.inDemo() && host.state().phase === "open") host.act({ type: "click", target: null });
  });

  on(window, "keydown", (e) => {
    if (host.inDemo()) {
      if (host.demoKey(e.code)) {
        e.preventDefault();
        return;
      }
      if (e.key === "Shift" || e.key === "Meta" || e.key === "Control" || e.key === "Alt") return;
      host.takeOver();
      if (host.state().phase === "open" && e.key !== "Tab") input.focus({ preventScroll: true });
    }
    host.touch();
    const had = root.contains(document.activeElement);
    if (e.key === "Escape" && host.state().phase === "open" && (host.stage || had)) {
      host.act({ type: "key", key: "Escape" });
      pill.hidden = false;
      pill.setAttribute("aria-expanded", "false");
      form.inert = true;
      if (had) pill.focus({ preventScroll: true });
    }
  });

  /* ── files: the plus opens the file dialog of the system; files can also be dropped onto the component ── */

  // Name shortened in the middle so the chip keeps its width: "quarterly-rep…t.pdf"
  const fileLabel = (name: string): { label: string; w: number } => {
    const MAXW = 150;
    const wOf = (s: string) => textWidth(host.fontChip, s);
    let label = name;
    if (wOf(name) > MAXW) {
      const dot = name.lastIndexOf(".");
      const tail = dot > 0 && name.length - dot <= 6 ? name.slice(dot - 1) : name.slice(-3);
      let head = name.slice(0, name.length - tail.length);
      while (head.length > 1 && wOf(head + "…" + tail) > MAXW) head = head.slice(0, -1);
      label = head + "…" + tail;
    }
    return { label, w: Math.round(wOf(label) + 94) };
  };
  const addFiles = (list: FileList) => {
    const room = LIMITS.maxFiles - host.state().files.filter((f) => !f.dead).length;
    const picked = [...list].slice(0, Math.max(0, room));
    if (!picked.length) return;
    const files: FileInfo[] = picked.map((f) => {
      const id = ++fileSeq;
      store.set(id, f);
      return { id, name: f.name, ...fileLabel(f.name) };
    });
    host.act({ type: "attach", files });
    host.onFilesChange(attached());
    focusField();
  };
  on(btn[0], "click", (e) => {
    host.takeOver();
    host.act({ type: "click", target: "attach", kbd: e.detail === 0 });
    file.click();
  });
  on(file, "change", () => {
    if (file.files) addFiles(file.files);
    file.value = "";
  });
  on(root, "dragover", (e) => {
    if (e.dataTransfer && [...e.dataTransfer.types].includes("Files")) e.preventDefault();
  });
  on(root, "drop", (e) => {
    if (!e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault();
    host.takeOver();
    addFiles(e.dataTransfer.files);
  });
  rm.forEach((el) =>
    on(el, "click", () => {
      const id = Number(el.dataset.id);
      host.takeOver();
      host.act({ type: "detach", id });
      store.delete(id);
      host.onFilesChange(attached());
      input.focus({ preventScroll: true });
    }),
  );

  /* ── voice ──
     The microphone drives the bars of the voice button; where the browser can recognise speech,
     the words go into the field as they are spoken. A product would plug its own speech-to-text in here. */

  const mic: {
    on: boolean;
    stream: MediaStream | null;
    ctx: AudioContext | null;
    an: AnalyserNode | null;
    buf: Uint8Array<ArrayBuffer> | null;
    rec: Recognition | null;
    base: string;
    finals: string;
    level: number;
  } = { on: false, stream: null, ctx: null, an: null, buf: null, rec: null, base: "", finals: "", level: 0 };

  const notice = (text: string) => {
    host.act({ type: "notice", text, hw: Math.round((30 + textWidth(host.fontChip, text) + 30) / 2) });
  };
  const setText = (v: string) => {
    input.value = v;
    host.act({ type: "input", value: v });
    host.onChange(v);
    input.scrollLeft = input.scrollWidth;
  };

  function stopVoice(): void {
    mic.on = false;
    mic.level = 0;
    const rec = mic.rec;
    mic.rec = null;
    if (rec) {
      try {
        rec.stop();
      } catch {
        /* not running */
      }
    }
    mic.stream?.getTracks().forEach((t) => t.stop());
    mic.ctx?.close().catch(() => undefined);
    mic.stream = mic.ctx = mic.an = mic.buf = null;
  }

  async function startVoice(): Promise<void> {
    if (mic.on) return;
    mic.on = true;
    mic.level = 0;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new DOMException("No microphone", "NotFoundError");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mic.on) {
        stream.getTracks().forEach((t) => t.stop()); // switched off while the permission prompt was open
        return;
      }
      mic.stream = stream;
      mic.ctx = new AudioContext();
      mic.an = mic.ctx.createAnalyser();
      mic.an.fftSize = 256;
      mic.ctx.createMediaStreamSource(stream).connect(mic.an);
      mic.buf = new Uint8Array(mic.an.fftSize);
    } catch (e) {
      const name = e instanceof Error ? e.name : "";
      stopVoice();
      host.act({ type: "voice", on: false });
      notice(name === "NotAllowedError" || name === "SecurityError" ? CONTENT.micBlocked : CONTENT.micMissing);
      return;
    }
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) {
      notice(CONTENT.noDictation); // still listening: the bars follow the voice
      return;
    }
    const rec = new SR();
    rec.lang = navigator.language || "pt-BR";
    rec.interimResults = true;
    rec.continuous = true;
    mic.base = input.value ? input.value.replace(/\s*$/, " ") : "";
    mic.finals = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) mic.finals += r[0].transcript;
        else interim += r[0].transcript;
      }
      setText((mic.base + mic.finals + interim).slice(0, LIMITS.maxLength));
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      notice(e.error === "not-allowed" || e.error === "service-not-allowed" ? CONTENT.micBlocked : CONTENT.noDictation);
    };
    rec.onend = () => {
      if (mic.rec === rec && mic.on) {
        stopVoice();
        host.act({ type: "voice", on: false });
      }
    };
    mic.rec = rec;
    try {
      rec.start();
    } catch {
      /* already started */
    }
  }

  function syncVoice(): void {
    if (host.inDemo()) return;
    const want = host.state().voice;
    if (want && !mic.on) void startVoice();
    if (!want && mic.on) stopVoice();
  }

  on(btn[1], "click", (e) => {
    host.takeOver();
    host.act({ type: "click", target: "voice", kbd: e.detail === 0 });
    syncVoice();
    // with a mouse the caret stays in the field, so typing and Enter keep working; a tap must not raise the keyboard
    if (e.detail > 0 && lastPointer === "mouse") input.focus({ preventScroll: true });
  });

  return {
    syncVoice,
    level(dt) {
      if (!mic.an || !mic.buf) {
        mic.level += (0 - mic.level) * Math.min(1, dt * 6);
        return mic.level;
      }
      mic.an.getByteTimeDomainData(mic.buf);
      let sum = 0;
      for (let i = 0; i < mic.buf.length; i++) {
        const v = (mic.buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = clamp(Math.sqrt(sum / mic.buf.length) * 4.5);
      mic.level += (rms - mic.level) * Math.min(1, dt * (rms > mic.level ? 18 : 6));
      return mic.level;
    },
    focusField,
    clearFiles() {
      store.clear();
    },
    mic,
    dispose() {
      stopVoice();
      off.forEach((fn) => fn());
    },
  };
}
