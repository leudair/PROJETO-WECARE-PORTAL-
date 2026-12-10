// Dominios onde os sites de verdade da Vitrine (sem iframe do UberDesigner)
// podem ser servidos. Mais de um porque o DNS do dominio principal da
// agencia (agenciawecare.com.br) ainda depende do Registro.br pra terminar
// de configurar — enquanto isso, usamos wecaremidias.com.br, que ja tem o
// DNS todo gerenciado pela propria Vercel. Os dois ficam ativos ao mesmo
// tempo; nao precisa tirar um pra colocar o outro.
export const VITRINE_SITES_HOSTS = ["sites.agenciawecare.com.br", "sites.wecaremidias.com.br"] as const;

export function isVitrineSitesHost(host: string): boolean {
  return VITRINE_SITES_HOSTS.some((h) => host === h || host.startsWith(`${h}:`));
}

export function isVitrineSitesUrl(url: string): boolean {
  return VITRINE_SITES_HOSTS.some((h) => url.startsWith(`https://${h}/`));
}
