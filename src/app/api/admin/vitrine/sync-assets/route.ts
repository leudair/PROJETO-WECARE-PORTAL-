import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/data/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "vitrine";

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
};

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  woff2: "font/woff2",
};

export async function GET(request: Request) {
  await requireAdmin();

  const template = new URL(request.url).searchParams.get("template");
  if (!template || !(template in TEMPLATES)) {
    return NextResponse.json({ error: "Template desconhecido. Use ?template=arden (por exemplo)." }, { status: 400 });
  }

  const { base, files } = TEMPLATES[template];
  const admin = createAdminClient();
  const resultados: { file: string; ok: boolean; erro?: string }[] = [];

  for (const file of files) {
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

  const falhas = resultados.filter((r) => !r.ok);
  return NextResponse.json({ template, total: files.length, falhas: falhas.length, resultados });
}
