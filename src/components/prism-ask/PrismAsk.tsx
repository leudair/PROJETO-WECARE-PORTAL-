"use client";

import { Inter } from "next/font/google";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { CONTENT, VIEW } from "./content";
import type { Submitted } from "./lib/input";
import styles from "./PrismAsk.module.css";
import "./styles/tokens.css";

// Registra a fonte "Inter" peso 500 (a única usada); tokens.css referencia o
// nome literal "Inter" no canvas, então basta este import rodar em algum lugar
// da árvore para o @font-face existir — não precisamos da variável CSS dele.
const inter = Inter({ weight: ["500"], subsets: ["latin"] });

export interface PrismAskHandle {
  /** Chamar quando a resposta do agente chegar: tira o chip "Pensando...". */
  done(): void;
  /** Mostra um aviso curto no lugar do chip de status (ex.: erro do agente). */
  notice(text: string): void;
  /** Põe o foco no campo, como se a pessoa tivesse clicado no botão. */
  focusField(): void;
}

export interface PrismAskProps {
  onSubmit(payload: Submitted): void;
  onChange?(text: string): void;
  onFilesChange?(files: File[]): void;
}

function hasWebgl(): boolean {
  try {
    const cv = document.createElement("canvas");
    return !!(cv.getContext("webgl") || cv.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

export const PrismAsk = forwardRef<PrismAskHandle, PrismAskProps>(function PrismAsk(
  { onSubmit, onChange, onFilesChange },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const attachRef = useRef<HTMLButtonElement>(null);
  const voiceRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rm0 = useRef<HTMLButtonElement>(null);
  const rm1 = useRef<HTMLButtonElement>(null);
  const rm2 = useRef<HTMLButtonElement>(null);
  const engineRef = useRef<import("./lib/engine").Engine | null>(null);
  const [supported, setSupported] = useState(true);

  useImperativeHandle(ref, () => ({
    done: () => engineRef.current?.done(),
    notice: (text: string) => engineRef.current?.notice(text),
    focusField: () => engineRef.current?.focusField(),
  }));

  useEffect(() => {
    if (!hasWebgl()) {
      setSupported(false);
      return;
    }
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const pill = pillRef.current;
    const form = formRef.current;
    const input = inputRef.current;
    const attach = attachRef.current;
    const voice = voiceRef.current;
    const send = sendRef.current;
    const file = fileRef.current;
    const rm = [rm0.current, rm1.current, rm2.current];
    if (!root || !canvas || !pill || !form || !input || !attach || !voice || !send || !file || rm.some((b) => !b)) {
      return;
    }

    let disposed = false;
    import("./lib/engine").then(({ boot }) => {
      if (disposed) return;
      boot({
        root,
        canvas,
        els: { root, pill, form, input, btn: [attach, voice, send], rm: rm as HTMLButtonElement[], file },
        view: VIEW,
        stage: false,
        onSubmit,
        onChange: onChange ?? (() => undefined),
        onFilesChange: onFilesChange ?? (() => undefined),
      }).then((engine) => {
        if (disposed) {
          engine.dispose();
          return;
        }
        engineRef.current = engine;
      });
    });

    return () => {
      disposed = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!supported) {
    return (
      <div className={`prism-root ${inter.className} ${styles.root}`}>
        <p>{CONTENT.noWebgl}</p>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`prism-root ${inter.className} ${styles.root}`}>
      <div className={styles.stage}>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
        <button ref={pillRef} type="button" className={styles.pill} aria-label={CONTENT.label} aria-expanded="false" />
        <form ref={formRef} className={styles.form} inert>
          <label className={styles.srOnly} htmlFor="prism-ask-input">
            {CONTENT.field}
          </label>
          <input ref={inputRef} id="prism-ask-input" type="text" className={styles.input} autoComplete="off" />
          <button ref={attachRef} type="button" className={`${styles.btn} ${styles.btnAttach}`} aria-label={CONTENT.attach} />
          <button ref={voiceRef} type="button" className={`${styles.btn} ${styles.btnVoice}`} aria-label={CONTENT.voice} />
          <button ref={sendRef} type="submit" className={`${styles.btn} ${styles.btnSend}`} aria-label={CONTENT.send} />
        </form>
        <input ref={fileRef} type="file" multiple className={styles.fileInput} tabIndex={-1} aria-hidden="true" />
        {[rm0, rm1, rm2].map((r, i) => (
          <button key={i} ref={r} type="button" className={styles.remove} aria-label={CONTENT.remove} />
        ))}
      </div>
    </div>
  );
});
