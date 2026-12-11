// Roteiro da cena de demonstração: abre, digita, envia, espera, reseta, repete.
//
// Nunca ativado neste componente de produção (usamos sempre `stage: false` no engine,
// a versão "componente sozinho"). O engine ainda cria e referencia um Demo porque a
// orquestração de boot é a mesma nos dois modos; aqui ela simplesmente nunca dá `tick`.

import { CONTENT, DEMO } from "../content";
import type { Action, State } from "./state";

export interface Demo {
  /**
   * Avança o roteiro em `now` (segundos). Despacha os eventos sintéticos no `dispatch`
   * dado e devolve para onde o vidro deve olhar e o nível (fake) do microfone.
   */
  tick(S: State, now: number, dispatch: (ev: Action, now: number) => void): { aim: [number, number]; level: number };
  /** Volta ao início do roteiro (chamado quando uma pessoa assume o controle). */
  reset(): void;
}

interface Step {
  /** Segundo do roteiro em que o passo dispara. */
  at: number;
  run(dispatch: (ev: Action, now: number) => void): void;
}

export function createDemo(): Demo {
  const period = DEMO.length + DEMO.idle;
  const prompt = CONTENT.demoPrompt;

  // digita a pergunta ao longo da primeira metade do roteiro, caractere por caractere
  const typeStart = 0.6;
  const typeEnd = DEMO.length * 0.42;
  const typeSpan = Math.max(0.1, typeEnd - typeStart);

  const steps: Step[] = [{ at: 0.2, run: (d) => d({ type: "click", target: "pill" }, 0) }];
  for (let i = 1; i <= prompt.length; i++) {
    steps.push({ at: typeStart + (typeSpan * i) / prompt.length, run: (d) => d({ type: "input", value: prompt.slice(0, i) }, 0) });
  }
  steps.push({ at: typeEnd + 0.5, run: (d) => d({ type: "click", target: "send" }, 0) });
  steps.push({ at: DEMO.length - 0.4, run: (d) => d({ type: "done" }, 0) });
  steps.push({ at: DEMO.length + 0.15, run: (d) => d({ type: "reset" }, 0) });
  steps.sort((a, b) => a.at - b.at);

  let cursor = 0;
  let lastLoop = -1;

  return {
    tick(_S, now, dispatch) {
      const loopT = ((now % period) + period) % period;
      const loop = Math.floor(now / period);
      if (loop !== lastLoop) {
        cursor = 0;
        lastLoop = loop;
      }
      while (cursor < steps.length && steps[cursor].at <= loopT) {
        steps[cursor].run((ev) => dispatch(ev, now));
        cursor++;
      }
      const aim: [number, number] = [0.5 * Math.sin((loopT / period) * Math.PI * 2), 0.18 * Math.cos((loopT / period) * Math.PI * 4)];
      const typing = loopT >= typeStart && loopT <= typeEnd;
      return { aim, level: typing ? 0 : 0 };
    },
    reset() {
      cursor = 0;
      lastLoop = -1;
    },
  };
}
