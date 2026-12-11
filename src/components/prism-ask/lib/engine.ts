// Orquestra tudo: lê os tokens, mede o texto, cria o renderer, liga a entrada,
// roda o laço de quadros e expõe os poucos métodos que o componente React precisa.

import type { View } from "../content";
import { createDemo } from "./demo";
import type { Controls, Submitted } from "./input";
import { bindInput } from "./input";
import { createRenderer, measure } from "./render";
import type { Chip, Geom } from "./render";
import { dispatch, initialState, motion, val } from "./state";
import type { Action, State } from "./state";
import { readTokens } from "./tokens";

export interface EngineOptions {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  els: Controls;
  view: View;
  /**
   * `true` liga a cena de demonstração gravada (nunca usado em produção aqui:
   * este componente sempre roda com `stage: false`, "o componente sozinho").
   */
  stage: boolean;
  onSubmit(payload: Submitted): void;
  onChange(text: string): void;
  onFilesChange(files: File[]): void;
}

export interface Engine {
  /** Chamar quando a resposta assíncrona terminar: tira o chip "Pensando...". */
  done(): void;
  /** Mostra um aviso curto no chip de status (ex.: erro do agente). */
  notice(text: string): void;
  /** Põe o foco no campo, como se a pessoa tivesse clicado na pílula. */
  focusField(): void;
  dispose(): void;
}

export async function boot(opts: EngineOptions): Promise<Engine> {
  const { root, canvas, els, view, stage } = opts;

  const tokens = readTokens(root);
  const M = measure(tokens);
  const S: State = initialState(M.chipHW);
  const renderer = createRenderer(canvas, tokens, M, view);
  const demo = createDemo();

  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced) motion.dur = 0.001;

  let lastGeom: Geom | null = null;
  // Alvo cru do ponteiro (-1..1); o quanto o vidro de fato segue esse alvo é o
  // tween S.tw.gain (acalma perto de um controle, some quando o ponteiro sai).
  let aimTarget: [number, number] = [0, 0];
  let demoAim: [number, number] = [0, 0];
  let demoActive = stage;
  let disposed = false;
  let raf = 0;

  const act = (ev: Action, now = performance.now() / 1000) => dispatch(S, ev, now);

  const input = bindInput({
    els,
    fontChip: tokens.fontChip,
    stage,
    inDemo: () => demoActive,
    takeOver: () => {
      if (demoActive) {
        demoActive = false;
        demo.reset();
        dispatch(S, { type: "reset" }, performance.now() / 1000);
      }
    },
    demoKey: () => false,
    act,
    touch: () => undefined,
    state: () => S,
    geom: () => lastGeom,
    toComponent(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const scale = rect.width > 0 ? view.width / rect.width : 1;
      const vx = (clientX - rect.left) * scale;
      const vy = (clientY - rect.top) * scale;
      const zoom = lastGeom?.zoom || 1;
      return { x: 540 + (vx - view.width / 2) / zoom, y: 540 + (vy - view.height / 2) / zoom };
    },
    aim(x, y) {
      aimTarget = [x, y];
    },
    onSubmit: opts.onSubmit,
    onChange: opts.onChange,
    onFilesChange: opts.onFilesChange,
  });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    renderer.setScale(rect.width > 0 ? (dpr * rect.width) / view.width : dpr);
    renderer.setVisible(view.width);
  }
  resize();
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  ro?.observe(canvas);

  const isFileChip = (c: Chip): c is Chip & { kind: "file" } => c.kind === "file";

  // Os "x" de remover são botões reais (foco, toque, leitor de tela); a posição
  // deles segue a geometria animada dos chips desenhados no canvas.
  function placeRemoveButtons(G: Geom) {
    const files = G.chips.filter(isFileChip);
    els.rm.forEach((btn, i) => {
      const c = files[i];
      if (!c || !c.on) {
        btn.style.display = "none";
        return;
      }
      const x = c.cx + c.hw - 27;
      const leftPct = ((view.width / 2 + (x - 540)) / view.width) * 100;
      const topPct = ((view.height / 2 + (c.cy - 540)) / view.height) * 100;
      btn.style.display = "block";
      btn.style.left = `${leftPct}%`;
      btn.style.top = `${topPct}%`;
      btn.dataset.id = String(c.f.id);
    });
  }

  function frame() {
    if (disposed) return;
    const now = performance.now() / 1000;
    let level = 0;
    if (demoActive) {
      const d = demo.tick(S, now, act);
      demoAim = d.aim;
      level = d.level;
    } else {
      level = input.level(1 / 60);
    }
    input.syncVoice();
    S.scroll = els.input.scrollLeft; // o texto desenhado no canvas segue a rolagem real do <input>
    const gain = demoActive ? 1 : val(S.tw.gain, now);
    const target = demoActive ? demoAim : aimTarget;
    const aim: [number, number] = [target[0] * gain, target[1] * gain];
    lastGeom = renderer.draw(S, now, now, aim, level);
    placeRemoveButtons(lastGeom);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    done() {
      act({ type: "done" });
    },
    notice(text) {
      act({ type: "notice", text, hw: Math.round((60 + text.length * 7 + 30) / 2) });
    },
    focusField: input.focusField,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      input.dispose();
      renderer.dispose();
    },
  };
}
