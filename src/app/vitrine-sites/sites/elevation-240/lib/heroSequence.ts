import { invalidate, invalidateLayout, onViewportChange, subscribe } from "./scroll";
import { clamp } from "./math";

export type HeroManifest = {
  version: string;
  frameCount: number;
  pullbackStart: number;
  variants: Record<"desktop" | "mobile", { width: number; height: number; path: string }>;
};

type Options = {
  root: HTMLElement;
  stage: HTMLElement;
  media: HTMLElement;
  canvas: HTMLCanvasElement;
  manifest: HeroManifest;
  onReady: () => void;
  onError: () => void;
};

// Adaptado do motor original do template: a unica mudanca e' que o manifesto
// (quantidade de quadros, ponto do zoom-out, caminho de cada variante) vem
// pronto por parametro em vez de ser buscado via fetch("/hero-sequence/..."),
// ja que os quadros moram no nosso Storage, nao num /public do projeto. O
// resto (cache limitado de bitmaps, nunca mais de 2 downloads por vez, nunca
// volta um quadro mais antigo que o sentido do scroll) e' identico.
export function createHeroSequence({ root, stage, media, canvas, manifest, onReady, onError }: Options) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    onError();
    return () => {};
  }
  const cache = new Map<number, ImageBitmap>();
  const pending = new Map<number, AbortController>();
  const failed = new Set<number>();
  const mobile = matchMedia("(max-width: 767px)").matches;
  // Full-resolution frames need a tighter decoded-memory budget.
  const maxCache = mobile ? 6 : 8;
  const variant = manifest.variants[mobile ? "mobile" : "desktop"];
  let disposed = false;
  let ready = false;
  let visible = true;
  let top = 0;
  let travel = 1;
  let target = 0;
  let drawn = -1;
  let direction = 1;
  let progress = 0;
  let drawFrame = 0;
  let consecutiveErrors = 0;
  root.dataset.contentVisible = "false";

  const updateContent = () => {
    // Reveal on the first rendered pullback frame, while the camera is still moving.
    const reveal = progress >= manifest.pullbackStart && drawn / (manifest.frameCount - 1) >= manifest.pullbackStart;
    const value = String(reveal);
    if (root.dataset.contentVisible !== value) {
      root.dataset.contentVisible = value;
      invalidate();
    }
  };

  const positionMedia = () => {
    if (stage.clientWidth >= 768) {
      media.style.left = "0px";
      return;
    }
    // Keep the protagonist in view on portrait screens as the village opens out.
    const displayedProgress = drawn >= 0 ? drawn / (manifest.frameCount - 1) : 0;
    const t = clamp((displayedProgress - manifest.pullbackStart) / (1 - manifest.pullbackStart));
    const eased = 10 * t ** 3 - 15 * t ** 4 + 6 * t ** 5;
    const focus = 0.34 / (1 + eased);
    const x = clamp(stage.clientWidth / 2 - media.offsetWidth * focus, stage.clientWidth - media.offsetWidth, 0);
    media.style.left = `${x}px`;
  };
  const resize = () => {
    top = root.getBoundingClientRect().top + window.scrollY;
    // Keep the four-screen section, reserving its last 0.6 screen for the copy.
    travel = Math.max(1, root.offsetHeight - stage.offsetHeight * 1.6);
    root.dataset.scrubDistance = String(travel);
    positionMedia();
  };

  const draw = () => {
    drawFrame = 0;
    if (disposed || !cache.size) return;
    // Use the closest decoded frame during a fast jump without blending images.
    const index = cache.has(target)
      ? target
      : [...cache.keys()].reduce((a, b) => (Math.abs(a - target) < Math.abs(b - target) ? a : b));
    const bitmap = cache.get(index);
    if (!bitmap || index === drawn) return;
    // Out-of-order downloads must not briefly reverse time during a forward scrub.
    if (drawn >= 0 && ((target >= drawn && index < drawn) || (target <= drawn && index > drawn))) return;
    // Match the canvas backing store to the decoded asset resolution.
    if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    drawn = index;
    positionMedia();
    updateContent();
    root.dataset.frame = String(index);
    if (!ready) {
      ready = true;
      onReady();
    }
  };
  const requestDraw = () => {
    if (!drawFrame && !disposed) drawFrame = requestAnimationFrame(draw);
  };
  const evict = () => {
    if (cache.size <= maxCache) return;
    const farthest = [...cache.keys()]
      .filter((i) => i !== target && i !== drawn)
      .sort((a, b) => Math.abs(b - target) - Math.abs(a - target));
    while (cache.size > maxCache && farthest.length) {
      const i = farthest.shift()!;
      cache.get(i)?.close();
      cache.delete(i);
    }
    root.dataset.cachedFrames = String(cache.size);
  };

  const wanted = () => {
    const indices = [target];
    if (visible)
      for (let offset = 1; offset <= (mobile ? 3 : 4); offset++) {
        indices.push(target + offset * direction);
        if (offset <= (mobile ? 1 : 2)) indices.push(target - offset * direction);
      }
    return indices.filter((i) => i >= 0 && i < manifest.frameCount && !failed.has(i));
  };

  const pump = () => {
    if (disposed) return;
    const queue = wanted();
    // Aborted fetches still count as active until their finally handler releases them.
    for (const [i, task] of pending) if (!queue.includes(i)) task.abort();
    for (const i of queue) {
      if (pending.size >= 2) break;
      if (cache.has(i) || pending.has(i)) continue;
      const task = new AbortController();
      pending.set(i, task);
      const url = `${variant.path}/frame-${String(i).padStart(5, "0")}.webp?v=${manifest.version}`;
      void fetch(url, { signal: task.signal, cache: "force-cache" })
        .then((response) => {
          if (!response.ok) throw new Error(`Frame ${i}: ${response.status}`);
          return response.blob();
        })
        .then((blob) => createImageBitmap(blob))
        .then((bitmap) => {
          if (disposed || task.signal.aborted) {
            bitmap.close();
            return;
          }
          consecutiveErrors = 0;
          cache.set(i, bitmap);
          evict();
          requestDraw();
        })
        .catch(() => {
          if (disposed || task.signal.aborted) return;
          failed.add(i);
          consecutiveErrors++;
          if (!ready || consecutiveErrors >= 3) onError();
        })
        .finally(() => {
          pending.delete(i);
          if (!disposed) pump();
        });
    }
  };

  const update = (y: number) => {
    progress = clamp((y - top) / travel);
    positionMedia();
    updateContent();
    const next = Math.round(progress * (manifest.frameCount - 1));
    if (next !== target) direction = next > target ? 1 : -1;
    target = next;
    root.dataset.targetFrame = String(target);
    requestDraw();
    pump();
  };

  canvas.width = variant.width;
  canvas.height = variant.height;
  root.dataset.frameCount = String(manifest.frameCount);

  const stopViewport = onViewportChange(() => {
    resize();
    update(window.scrollY);
  });
  const unsubscribe = subscribe(update);
  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      pump();
    },
    { rootMargin: "200px" },
  );
  observer.observe(root);
  resize();
  update(window.scrollY);
  invalidateLayout();

  return () => {
    disposed = true;
    unsubscribe();
    stopViewport();
    observer.disconnect();
    cancelAnimationFrame(drawFrame);
    pending.forEach((task) => task.abort());
    cache.forEach((bitmap) => bitmap.close());
    cache.clear();
    delete root.dataset.contentVisible;
    delete root.dataset.scrubDistance;
    media.style.left = "";
    delete root.dataset.frame;
    delete root.dataset.targetFrame;
  };
}
