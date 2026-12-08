// Converte o nicho em texto (ex: "Imobiliário") num pedaco de URL (ex:
// "imobiliario") pra pasta dos sites publicados em sites.agenciawecare.com.br.
export function nicheSlug(niche: string) {
  return niche
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
