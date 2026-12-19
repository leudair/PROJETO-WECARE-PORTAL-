import type { AnalisePerfilDados, AnaliseResultado } from "@/lib/supabase/database.types";

const n = (v: number | null | undefined) => (v === null || v === undefined ? "—" : Math.round(v).toLocaleString("pt-BR"));

// Texto pronto para colar no WhatsApp junto com a imagem.
export function textoAnalise(perfil: AnalisePerfilDados, res: AnaliseResultado, comPacote: boolean) {
  const linhas = [
    `*Análise do perfil @${perfil.username}*`,
    `Nota geral: *${res.nota}/100* (${res.nivel})`,
    "",
    `• Seguidores: ${n(res.numeros.seguidores)}`,
    `• Média por Reels: ${n(res.numeros.media_views)} visualizações`,
    ...res.pilares.map((p) => `• ${p.nome}: ${p.nota}/${p.max}`),
    "",
    "*O que trabalhar no perfil:*",
    ...res.recomendacoes.map((r, i) => `${i + 1}. *${r.titulo}*: ${r.texto}`),
  ];
  if (comPacote) {
    linhas.push("", `*Recomendado para você:* ${res.pacote.nome} por R$ ${res.pacote.preco},00`);
  }
  return linhas.join("\n");
}
