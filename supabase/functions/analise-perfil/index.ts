// Analise de perfil do Instagram para o portal (portalwecare.com.br).
// - Quem chama: o servidor do portal, com o login da pessoa (Authorization: Bearer <token do usuario>).
// - Busca so dados PUBLICOS na Apify (perfil + ultimos Reels). A chave da Apify fica so aqui (secret).
// - Calcula nota 0-100 em 5 pilares e recomendacoes SO com numeros reais (nada inventado).
// - Grava em analises_perfil e devolve o id.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

function apifyToken() {
  const n = Object.keys(Deno.env.toObject()).find((k) => k.toUpperCase().includes("APIFY"));
  return n ? Deno.env.get(n) ?? "" : "";
}

// Roda um ator da Apify, espera terminar e devolve itens + custo real (usageTotalUsd).
async function ator(nome: string, entrada: unknown): Promise<{ itens: any[]; usd: number }> {
  const tk = apifyToken();
  if (!tk) throw new Error("chave da Apify nao configurada");
  let r = await fetch(`https://api.apify.com/v2/acts/${nome}/runs?waitForFinish=60&token=${tk}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entrada),
    signal: AbortSignal.timeout(70000),
  });
  if (!r.ok) throw new Error(`${nome} ${r.status} ${(await r.text()).slice(0, 200)}`);
  let run = (await r.json()).data;
  for (let i = 0; i < 2 && !["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"].includes(run.status); i++) {
    r = await fetch(`https://api.apify.com/v2/actor-runs/${run.id}?waitForFinish=50&token=${tk}`, {
      signal: AbortSignal.timeout(60000),
    });
    run = (await r.json()).data;
  }
  if (run.status !== "SUCCEEDED") throw new Error(`${nome} terminou com status ${run.status}`);
  const it = await fetch(`https://api.apify.com/v2/datasets/${run.defaultDatasetId}/items?clean=true&token=${tk}`);
  const itens = await it.json();
  return { itens: Array.isArray(itens) ? itens : [], usd: Number(run.usageTotalUsd ?? 0) };
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// Tabela oficial de pacotes (a mesma do cartao de analise do WhatsApp).
const FAIXAS = [
  { ate: 10000, nome: "Pacote 10 Reels", preco: 97, views: 2000, pubs: 10 },
  { ate: 20000, nome: "Pacote 15 Reels", preco: 197, views: 5000, pubs: 15 },
  { ate: 40000, nome: "Pacote 15 Reels TOP", preco: 297, views: 10000, pubs: 15 },
  { ate: Infinity, nome: "Pacote 20 Reels", preco: 497, views: 15000, pubs: 20 },
];

type Pilar = { id: string; nome: string; nota: number; max: number; resumo: string; status: "bom" | "medio" | "ruim" };
const status = (nota: number, max: number): Pilar["status"] => (nota / max >= 0.7 ? "bom" : nota / max >= 0.4 ? "medio" : "ruim");

function analisar(p: any, reels: any[], posts: any[]) {
  const seguidores = num(p.followersCount) ?? 0;
  const agora = Date.now();
  const pilares: Pilar[] = [];
  const recs: { titulo: string; texto: string }[] = [];

  // 1. Bio e identidade (20)
  let bio = 0;
  const faltas: string[] = [];
  if (String(p.biography ?? "").trim().length >= 20) bio += 6; else faltas.push("uma bio que diga o que você faz");
  if (p.externalUrl) bio += 5; else faltas.push("um link na bio (WhatsApp ou site)");
  if (p.businessCategoryName) bio += 3; else faltas.push("a categoria do perfil");
  if (String(p.fullName ?? "").trim()) bio += 3; else faltas.push("um nome de exibição");
  if (p.profilePicUrl || p.profilePicUrlHD) bio += 3;
  pilares.push({ id: "bio", nome: "Bio e identidade", nota: bio, max: 20, status: status(bio, 20),
    resumo: faltas.length ? `Falta ${faltas.join(", ")}.` : "Bio completa, com link e categoria." });
  if (faltas.length) recs.push({ titulo: "Complete a sua bio", texto: `Hoje falta ${faltas.join(", ")}. A bio é a primeira coisa que o visitante lê antes de decidir seguir.` });

  // 2. Frequencia (20): posts nos ultimos 30 dias (ate os 12 ultimos que o Instagram mostra)
  const datas = posts.map((x) => Date.parse(x.timestamp)).filter(Number.isFinite).sort((a, b) => b - a);
  const em30 = datas.filter((d) => agora - d <= 30 * 86400000).length;
  const diasSemPostar = datas.length ? Math.floor((agora - datas[0]) / 86400000) : null;
  const freq = em30 >= 12 ? 20 : em30 >= 8 ? 16 : em30 >= 4 ? 10 : em30 >= 1 ? 5 : 0;
  pilares.push({ id: "frequencia", nome: "Frequência", nota: freq, max: 20, status: status(freq, 20),
    resumo: `${em30} publicações nos últimos 30 dias${diasSemPostar !== null ? `; a última foi há ${diasSemPostar} dia(s)` : ""}.` });
  if (em30 < 8) recs.push({ titulo: "Publique com mais constância", texto: `Foram ${em30} publicações nos últimos 30 dias. Perfis que crescem publicam de 3 a 5 vezes por semana; comece com uma rotina fixa de pelo menos 2 Reels por semana.` });

  // 3. Alcance dos Reels (20): media de visualizacoes / seguidores
  const views = reels.map((r) => num(r.videoPlayCount) ?? num(r.igPlayCount) ?? num(r.videoViewCount)).filter((v): v is number => v !== null);
  const mediaViews = media(views);
  const alcance = mediaViews !== null && seguidores > 0 ? (mediaViews / seguidores) * 100 : null;
  const alc = alcance === null ? 0 : alcance >= 100 ? 20 : alcance >= 50 ? 16 : alcance >= 20 ? 10 : alcance >= 10 ? 6 : 3;
  pilares.push({ id: "alcance", nome: "Alcance dos Reels", nota: alc, max: 20, status: status(alc, 20),
    resumo: alcance === null ? "Não encontramos Reels recentes no perfil." : `Cada Reels chega, em média, a ${fmt(mediaViews!)} pessoas: ${Math.round(alcance)}% dos seus seguidores.` });
  if (alcance === null) recs.push({ titulo: "Comece a usar Reels", texto: "O perfil não tem Reels recentes. Hoje o Reels é o formato que mais leva o perfil para quem ainda não segue você." });
  else if (alcance < 50) recs.push({ titulo: "Faça os Reels saírem da bolha", texto: `Seus Reels chegam a ${Math.round(alcance)}% dos seus seguidores. Ganchos fortes nos 3 primeiros segundos, legenda na tela e áudios em alta ajudam o Instagram a entregar para mais gente.` });

  // 4. Engajamento (20): (curtidas + comentarios) / seguidores, nas ultimas publicacoes
  const eng = posts.map((x) => (num(x.likesCount) ?? 0) + (num(x.commentsCount) ?? 0));
  const mediaEng = media(eng);
  const taxa = mediaEng !== null && seguidores > 0 ? (mediaEng / seguidores) * 100 : null;
  const en = taxa === null ? 0 : taxa >= 6 ? 20 : taxa >= 3 ? 15 : taxa >= 1.5 ? 10 : taxa >= 0.5 ? 5 : 2;
  const mediaCom = media(posts.map((x) => num(x.commentsCount) ?? 0));
  pilares.push({ id: "engajamento", nome: "Engajamento", nota: en, max: 20, status: status(en, 20),
    resumo: taxa === null ? "Sem publicações suficientes para medir." : `Taxa de ${taxa.toFixed(1).replace(".", ",")}%: em média ${fmt(mediaEng!)} curtidas e comentários por publicação.` });
  if (taxa !== null && taxa < 3) recs.push({ titulo: "Puxe mais conversa", texto: `A taxa de engajamento está em ${taxa.toFixed(1).replace(".", ",")}%${mediaCom !== null ? `, com ${fmt(mediaCom)} comentário(s) por post` : ""}. Termine as legendas com uma pergunta e responda todos os comentários na primeira hora.` });

  // 5. Formato (20): Reels no mix, duracao e variedade
  const tipos = posts.map((x) => String(x.productType ?? x.type ?? "").toLowerCase());
  const nReels = tipos.filter((t) => t.includes("clip") || t.includes("video") || t.includes("reel")).length;
  const nCarrossel = tipos.filter((t) => t.includes("sidecar") || t.includes("carousel")).length;
  const pctReels = posts.length ? (nReels / posts.length) * 100 : 0;
  const durs = reels.map((r) => num(r.videoDuration)).filter((v): v is number => v !== null);
  const durMedia = media(durs);
  let fo = pctReels >= 50 ? 10 : pctReels >= 25 ? 6 : 2;
  fo += durMedia === null ? 0 : durMedia <= 30 ? 5 : durMedia <= 60 ? 3 : 1;
  fo += nCarrossel > 0 ? 5 : 0;
  pilares.push({ id: "formato", nome: "Formato", nota: fo, max: 20, status: status(fo, 20),
    resumo: `${Math.round(pctReels)}% das últimas publicações são Reels${durMedia !== null ? `, com ${Math.round(durMedia)} segundos em média` : ""}${nCarrossel ? `; ${nCarrossel} carrossel(éis)` : "; nenhum carrossel"}.` });

  // Reels curtos x longos (so se tiver dos dois)
  const comDur = reels.map((r) => ({ d: num(r.videoDuration), v: num(r.videoPlayCount) ?? num(r.igPlayCount) })).filter((x) => x.d !== null && x.v !== null) as { d: number; v: number }[];
  const curtos = comDur.filter((x) => x.d <= 20), longos = comDur.filter((x) => x.d > 20);
  if (curtos.length >= 2 && longos.length >= 2) {
    const mc = media(curtos.map((x) => x.v))!, ml = media(longos.map((x) => x.v))!;
    if (mc > ml * 1.3) recs.push({ titulo: "Aposte em Reels curtos", texto: `Seus Reels de até 20 segundos tiveram ${fmt(mc)} visualizações em média, contra ${fmt(ml)} dos mais longos.` });
    else if (ml > mc * 1.3) recs.push({ titulo: "Seus Reels mais longos funcionam", texto: `Os Reels com mais de 20 segundos tiveram ${fmt(ml)} visualizações em média, contra ${fmt(mc)} dos curtos. Mantenha conteúdos com mais profundidade.` });
  }
  if (nCarrossel === 0 && posts.length >= 6) recs.push({ titulo: "Use carrossel", texto: "Não há carrosséis entre as últimas publicações. Carrossel com dicas é o formato que mais gera salvamentos e compartilhamentos." });

  // Melhor dia da semana (so com 6+ Reels com data)
  const porDia: Record<number, number[]> = {};
  for (const r of reels) {
    const t = Date.parse(r.timestamp), v = num(r.videoPlayCount) ?? num(r.igPlayCount);
    if (!Number.isFinite(t) || v === null) continue;
    const d = new Date(t - 3 * 3600000).getUTCDay();
    (porDia[d] ??= []).push(v);
  }
  const dias = Object.entries(porDia).filter(([, vs]) => vs.length >= 2).map(([d, vs]) => ({ d: Number(d), m: media(vs)! })).sort((a, b) => b.m - a.m);
  if (reels.length >= 6 && dias.length >= 2) recs.push({ titulo: `Poste mais na ${DIAS[dias[0].d]}`, texto: `Os Reels publicados na ${DIAS[dias[0].d]} tiveram ${fmt(dias[0].m)} visualizações em média, o melhor dia do seu perfil.` });

  // Melhor e pior Reels
  const ordenados = reels
    .map((r) => ({ url: r.url ?? (r.shortCode ? `https://www.instagram.com/reel/${r.shortCode}/` : null), views: num(r.videoPlayCount) ?? num(r.igPlayCount), curtidas: num(r.likesCount), comentarios: num(r.commentsCount), data: r.timestamp ?? null, legenda: String(r.caption ?? "").slice(0, 90), capa: r.displayUrl ?? null }))
    .filter((r) => r.views !== null)
    .sort((a, b) => b.views! - a.views!);

  const nota = pilares.reduce((s, x) => s + x.nota, 0);
  const faixa = FAIXAS.find((f) => seguidores <= f.ate)!;
  return {
    nota,
    nivel: nota >= 75 ? "Perfil forte" : nota >= 50 ? "Bom, com pontos a melhorar" : nota >= 30 ? "Precisa de atenção" : "Começando",
    pilares,
    numeros: { seguidores, seguindo: num(p.followsCount), publicacoes: num(p.postsCount), media_views: mediaViews, alcance_pct: alcance, engajamento_pct: taxa, posts_30d: em30, reels_analisados: views.length },
    melhor: ordenados[0] ?? null,
    pior: ordenados.length > 1 ? ordenados[ordenados.length - 1] : null,
    recomendacoes: recs.slice(0, 5),
    pacote: { nome: faixa.nome, preco: faixa.preco, publicacoes: faixa.pubs, views_extra: faixa.views, views_depois: mediaViews !== null ? Math.round(mediaViews + faixa.views) : null },
  };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, erro: "use POST" }, 405);
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: u } = await db.auth.getUser(token);
  const uid = u?.user?.id ?? null;
  if (!uid) return json({ ok: false, erro: "faça login de novo" }, 401);
  const { data: prof } = await db.from("profiles").select("id, role").eq("id", uid).maybeSingle();
  if (!prof || !["admin", "manager", "employee"].includes(prof.role)) return json({ ok: false, erro: "sem permissão" }, 403);

  const b = await req.json().catch(() => ({}));
  const usuario = String(b.usuario ?? "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").split(/[/?\s]/)[0].toLowerCase();
  if (!/^[a-z0-9._]{1,30}$/.test(usuario)) return json({ ok: false, erro: "Digite um @ válido do Instagram." }, 400);

  try {
    const [perfil, reels] = await Promise.all([
      ator("apify~instagram-profile-scraper", { usernames: [usuario] }),
      ator("apify~instagram-reel-scraper", { username: [usuario], resultsLimit: 12 }).catch(() => ({ itens: [], usd: 0 })),
    ]);
    const p = perfil.itens[0];
    const custo = perfil.usd + reels.usd;
    if (!p || p.error || !p.username) return json({ ok: false, erro: "Perfil não encontrado. Confira o @." });
    if (p.private) return json({ ok: false, erro: "Esse perfil é privado: só dá para analisar perfis abertos." });

    const posts = (p.latestPosts ?? []).slice(0, 12);
    const listaReels = reels.itens.filter((r: any) => !r.error).slice(0, 12);
    const resultado = analisar(p, listaReels, posts);
    const resumoPerfil = {
      username: p.username, nome: p.fullName ?? null, bio: p.biography ?? null, link: p.externalUrl ?? null,
      categoria: p.businessCategoryName ?? null, verificado: !!p.verified, foto: p.profilePicUrlHD ?? p.profilePicUrl ?? null,
      seguidores: num(p.followersCount), seguindo: num(p.followsCount), publicacoes: num(p.postsCount),
    };
    const { data: linha, error } = await db.from("analises_perfil").insert({
      criado_por: prof.id, usuario: p.username, perfil: resumoPerfil,
      reels: listaReels.map((r: any) => ({ url: r.url, views: num(r.videoPlayCount) ?? num(r.igPlayCount), curtidas: num(r.likesCount), comentarios: num(r.commentsCount), duracao: num(r.videoDuration), data: r.timestamp })),
      posts: posts.map((x: any) => ({ url: x.url, tipo: x.productType ?? x.type, curtidas: num(x.likesCount), comentarios: num(x.commentsCount), data: x.timestamp })),
      resultado, custo_usd: Math.round(custo * 10000) / 10000,
    }).select("id").single();
    if (error) throw error;
    return json({ ok: true, id: linha.id });
  } catch (e) {
    await db.from("wa_webhook_eventos").insert({ fonte: "erro_analise_perfil", payload: { usuario, erro: String(e).slice(0, 500) }, processado: true }).then(() => {}, () => {});
    return json({ ok: false, erro: "A busca no Instagram falhou. Tente de novo em instantes." }, 502);
  }
});
