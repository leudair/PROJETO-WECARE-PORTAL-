import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/data/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "vitrine";

// Buscar e guardar os arquivos pode demorar — da margem pro plano da Vercel
// sem estourar o padrao (10s).
export const maxDuration = 60;

function frameFiles(variant: "desktop" | "mobile") {
  return Array.from({ length: 192 }, (_, i) => `hero-sequence/${variant}/frame-${String(i).padStart(5, "0")}.webp`);
}

const ELEVATION_IMAGE_NAMES = ["hero-outpaint", "infrastructure-street", "human-friendly-aerial", "interior-living-room", "house-render"];
function elevationImageFiles() {
  const files: string[] = [];
  for (const name of ELEVATION_IMAGE_NAMES) {
    for (const width of [1440, 2560]) {
      for (const ext of ["avif", "webp"]) files.push(`img/${name}-${width}.${ext}`);
    }
  }
  return files;
}

// Lista fixa de arquivos por template, baixados UMA VEZ do servidor do
// UberDesigner (que so a Vercel consegue acessar, nao o sandbox do agente) e
// guardados no nosso Storage. Depois disso o site nunca mais fala com o
// uberdesigner.ai. Visitar essa rota de novo so atualiza os arquivos (idempotente).
const TEMPLATES: Record<string, { base: string; files: string[] }> = {
  arden: {
    base: "https://assets.uberdesigner.ai/arden",
    files: [
      "building-exterior.jpg",
      "materials.jpg",
      "acoustic-comfort.jpg",
      "amenities.jpg",
      "concierge.jpg",
      "floor-plan-suite.svg",
      "floor-plan-residence.svg",
      "floor-plan-penthouse.svg",
      "logo-arden.svg",
      "icon-expand.svg",
    ],
  },
  "elevation-240": {
    base: "https://assets.uberdesigner.ai/elevation-240",
    files: [
      "hero-sequence/poster.webp",
      ...frameFiles("desktop"),
      ...frameFiles("mobile"),
      ...elevationImageFiles(),
      "svg/logo-mark.svg",
      "svg/logo-mark-white.svg",
      "svg/logo-mark-dark.svg",
      "svg/hero-cta-divider.svg",
      "fonts/Geist-Variable.woff2",
      "fonts/OFL-Geist.txt",
    ],
  },
  // Versoes simplificadas (so o visual com CSS/fontes, sem o filme/animacao do
  // prompt original): precisam so da foto de capa pra lista do admin.
  fiorinda: {
    base: "https://assets.uberdesigner.ai/fiorinda",
    files: ["og-image.jpg"],
  },
  // metal-piece: versao simplificada, mas usa as fotos reais do anel/mao/pecas
  // (sem video/WebGL/carrossel) — por isso precisa de mais que a capa.
  "metal-piece": {
    base: "https://assets.uberdesigner.ai/metal-piece",
    files: [
      "cover.6586534c.jpg",
      "ring-hero.webp",
      "hand.webp",
      "arcane-loop-gold.webp",
      "quiet-bloom-gold.webp",
      "flora-ring-gold.webp",
      "sacred-orbit-gold.webp",
      "wild-relic-gold.webp",
    ],
  },
  // round-metal: versao simplificada, usa a logo, o fundo e as fotos reais do
  // anel (sem o filme 3D scroll-scrubado do prompt original).
  "round-metal": {
    base: "https://assets.uberdesigner.ai/round-metal",
    files: [
      "cover.fde3a905.jpg",
      "img/logo.svg",
      "img/bg.webp",
      "img/photo-1-bg.webp",
      "img/photo-1-ring.webp",
      "img/photo-2-bg.webp",
      "img/photo-2-ring.webp",
      "img/photo-3-bg.webp",
      "img/photo-3-ring.webp",
    ],
  },
  // hard-agate: versao simplificada, usa a logo e as fotos reais do frasco e
  // da rocha (sem a explosao em canvas nem as animacoes de scroll do prompt original).
  "hard-agate": {
    base: "https://assets.uberdesigner.ai/hard-agate",
    files: ["cover.378f7228.jpg", "logo.svg", "bottle-tilted.webp", "scene3.webp"],
  },
  // fleur-zero: o template original e 100% 3D procedural (sem fotos) — a
  // versao simplificada e so texto/tipografia, entao so precisa da capa.
  "fleur-zero": {
    base: "https://assets.uberdesigner.ai/fleur-zero",
    files: ["cover.345879ac.jpg"],
  },
  // lacrima-foresta: versao simplificada, usa a logo e as fotos reais (ceu,
  // esfera, cards), sem a gota animada em canvas nem o zoom de scroll do prompt original.
  "lacrima-foresta": {
    base: "https://assets.uberdesigner.ai/lacrima-foresta",
    files: ["cover.98d2ccb7.jpg", "logo.svg", "sky.webp", "sphere.webp", "card-oil.webp", "card-fragrance.webp", "card-extraction.webp"],
  },
  // knowsugar: versao simplificada, usa a logo e as fotos reais do cubo/figura,
  // sem o estouro de graos em WebGL nem o scroll pinado do prompt original.
  knowsugar: {
    base: "https://assets.uberdesigner.ai/knowsugar",
    files: ["cover.4b88edba.jpg", "logo.svg", "cube.webp", "figure.webp"],
  },
  // melune: versao simplificada, usa a marca e o wordmark em SVG, sem a
  // jornada pinada em WebGL (palpebras, portal de luz) do prompt original.
  melune: {
    base: "https://assets.uberdesigner.ai/melune",
    files: ["cover.fcf36dbb.jpg", "mark.svg", "melune-wordmark.svg"],
  },
  // chest-pro: versao simplificada, usa a logo, o cavalo parado e as fotos
  // reais dos treinadores, sem o canvas com glitch RGB nem o GSAP de scroll do prompt original.
  "chest-pro": {
    base: "https://assets.uberdesigner.ai/chest-pro",
    files: [
      "cover.0341be8a.jpg",
      "logo.svg",
      "knight-hd.webp",
      "coach-1.webp",
      "coach-2.webp",
      "coach-3.webp",
      "coach-4.webp",
    ],
  },
  // kernel-code: versao simplificada, usa as dunas, a marca <K> parada e a
  // arte ascii das maos, sem o three.js com vidro refratando nem o campo de particulas do prompt original.
  "kernel-code": {
    base: "https://assets.uberdesigner.ai/kernel-code",
    files: ["cover.213903d7.jpg", "dunes.webp", "k-mark.svg", "hands-ascii.webp"],
  },
  // drift-school: versao simplificada, usa a logo e as fotos reais do asfalto
  // e dos instrutores, sem o canvas com carros derrapando e fumaca nem o scroll cinematografico do prompt original.
  "drift-school": {
    base: "https://assets.uberdesigner.ai/drift-school",
    files: [
      "cover.be309cfd.jpg",
      "logo.svg",
      "asphalt.webp",
      "car.webp",
      "sean.webp",
      "alex.webp",
      "sean-car.webp",
      "alex-car.webp",
    ],
  },
  // yourpeel: o template original e uma camiseta em three.js andando sozinha
  // com simulacao de tecido — a versao simplificada e so texto/tipografia, entao so precisa da capa.
  yourpeel: {
    base: "https://assets.uberdesigner.ai/yourpeel",
    files: ["cover.2ecd7724.jpg"],
  },
  // mersoie: o template original e 100% procedural (agua, tecido e estampas
  // geradas por codigo, sem nenhuma foto) — a versao simplificada usa so
  // swatches de cor em CSS, entao so precisa da capa.
  mersoie: {
    base: "https://assets.uberdesigner.ai/mersoie",
    files: ["cover.763bd4dc.jpg"],
  },
  // kitefold: versao simplificada, usa os 12 posteres reais dos trabalhos em
  // grade estatica, sem a fita 3D em three.js nem o tecido com fisica do prompt original.
  kitefold: {
    base: "https://assets.uberdesigner.ai/kitefold",
    files: [
      "cover.eef20336.jpg",
      "work-easylog-1440.webp",
      "work-dj-zak-1440.webp",
      "work-lacrima-foresta-1440.webp",
      "work-metal-piece-1440.webp",
      "work-wild-gallery-1440.webp",
      "work-portale-1440.webp",
      "work-planets-1440.webp",
      "work-lucent-1440.webp",
      "work-lucid-1440.webp",
      "work-nightdesk-1440.webp",
      "work-kaminari-1440.webp",
      "work-alpha-project-1440.webp",
    ],
  },
  // crystal-agency: versao simplificada, usa a logo e a imagem real do lirio
  // de cristal, sem os shaders WebGL (pena de vidro, lirio virando wireframe) do prompt original.
  "crystal-agency": {
    base: "https://assets.uberdesigner.ai/crystal-agency",
    files: ["cover.4cd1b0b0.jpg", "logo.svg", "flower-crystal.png"],
  },
  // lamplit: versao simplificada, usa a logo e os 21 posteres reais dos
  // trabalhos em grade estatica, sem o livro 3D com paginas que viram numa mesa com abajur do prompt original.
  lamplit: {
    base: "https://assets.uberdesigner.ai/lamplit",
    files: [
      "cover.200264b6.jpg",
      "logo.svg",
      "case-easylog.jpg",
      "case-lucid.jpg",
      "case-lacrima-foresta.jpg",
      "case-portale.jpg",
      "case-knowsugar.jpg",
      "case-lucent.jpg",
      "case-metal-piece.jpg",
      "case-hard-agate.jpg",
      "case-wild-gallery.jpg",
      "case-chest-pro.jpg",
      "case-duo-card.jpg",
      "case-kernel-code.jpg",
      "case-moorline.jpg",
      "case-planets.jpg",
      "case-drift-school.jpg",
      "case-dj-zak.jpg",
      "case-alpha-project.jpg",
      "case-ostrel.jpg",
      "case-nyblo-one.jpg",
      "case-orvane-cup.jpg",
      "case-detent.jpg",
    ],
  },
  // darkroom-portfolio: o template original so tem videos dos projetos (sem
  // posteres) — a versao simplificada e so texto/tipografia, entao so precisa da capa.
  "darkroom-portfolio": {
    base: "https://assets.uberdesigner.ai/darkroom-portfolio",
    files: ["cover.244b18d8.jpg"],
  },
  // mara-vellin: versao simplificada, usa as 28 fotos reais em grade estatica,
  // sem a esfera 3D que vira grade sob vidro curvo do prompt original.
  "mara-vellin": {
    base: "https://assets.uberdesigner.ai/mara-vellin",
    files: ["cover.b86f3b72.jpg", ...Array.from({ length: 28 }, (_, i) => `thumb/${String(i + 1).padStart(2, "0")}.webp`)],
  },
  // emil-ostrev: versao simplificada, usa as 30 fotos reais em grade estatica,
  // sem a helice 3D em three.js do prompt original.
  "emil-ostrev": {
    base: "https://assets.uberdesigner.ai/emil-ostrev",
    files: ["cover.07563fb1.jpg", ...Array.from({ length: 30 }, (_, i) => `photos/${String(i + 1).padStart(2, "0")}.jpg`)],
  },
  // nora-vale: versao simplificada, usa a foto real do video (still) e as 12
  // fotos reais do rolo, sem o pincel de fluido em WebGL2 do prompt original.
  "nora-vale": {
    base: "https://assets.uberdesigner.ai/nora-vale",
    files: [
      "cover.9f74286d.jpg",
      "img/hero_poster.webp",
      ...Array.from({ length: 12 }, (_, i) => `cards/card_${String(i + 1).padStart(2, "0")}.webp`),
    ],
  },
};

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  webp: "image/webp",
  avif: "image/avif",
  woff2: "font/woff2",
  txt: "text/plain",
};

// Templates grandes (dezenas ou centenas de arquivos, como o filme de 192
// quadros do elevation-240) sao baixados em lotes de ate BATCH_SIZE arquivos
// por visita (?batch=1, ?batch=2...), com CONCURRENCY arquivos em paralelo
// dentro de cada lote — evita estourar o tempo da funcao numa visita so.
// Templates pequenos (ex: arden) cabem inteiros numa chamada sem precisar de lote.
const BATCH_SIZE = 40;
const CONCURRENCY = 8;

export async function GET(request: Request) {
  await requireAdmin();

  const url = new URL(request.url);
  const template = url.searchParams.get("template");
  if (!template || !(template in TEMPLATES)) {
    return NextResponse.json({ error: "Template desconhecido. Use ?template=arden (por exemplo)." }, { status: 400 });
  }

  const { base, files } = TEMPLATES[template];
  const totalBatches = Math.ceil(files.length / BATCH_SIZE);
  const batchParam = url.searchParams.get("batch");
  const batch = batchParam ? Number(batchParam) : null;
  if (batch !== null && (!Number.isInteger(batch) || batch < 1 || batch > totalBatches)) {
    return NextResponse.json(
      { error: `Lote inválido. Use ?batch=1 até ?batch=${totalBatches}, ou omita pra tentar todos os ${files.length} arquivos de uma vez.` },
      { status: 400 },
    );
  }

  const slice = batch ? files.slice((batch - 1) * BATCH_SIZE, batch * BATCH_SIZE) : files;
  const admin = createAdminClient();
  const resultados: { file: string; ok: boolean; erro?: string }[] = [];

  async function processFile(file: string) {
    try {
      const resposta = await fetch(`${base}/${file}`);
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      const bytes = await resposta.arrayBuffer();
      const extensao = file.split(".").pop() ?? "";
      const caminho = `sites/${template}/${file}`;
      const { error } = await admin.storage.from(BUCKET).upload(caminho, bytes, {
        contentType: CONTENT_TYPES[extensao] ?? "application/octet-stream",
        upsert: true,
      });
      if (error) throw error;
      resultados.push({ file, ok: true });
    } catch (e) {
      resultados.push({ file, ok: false, erro: e instanceof Error ? e.message : String(e) });
    }
  }

  for (let i = 0; i < slice.length; i += CONCURRENCY) {
    await Promise.all(slice.slice(i, i + CONCURRENCY).map(processFile));
  }

  const falhas = resultados.filter((r) => !r.ok);
  return NextResponse.json({
    template,
    batch,
    totalBatches,
    totalArquivosDoTemplate: files.length,
    totalNesseLote: slice.length,
    falhas: falhas.length,
    resultados,
  });
}
