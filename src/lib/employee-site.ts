// Cada funcionária representa um "W" dentro do cadastro (ex: "W2 - Claúdia
// Beranger") — o nome é rotativo, mas o W é fixo, então os links por
// funcionária (site institucional, IA) são montados a partir dele, nunca do nome.
const WECAREMIDIAS_BASE = "https://www.wecaremidias.com.br";
const IAWECARE_BASE = "https://iawecare.com.br";
const LOJAWECARE_BASE = "https://lojawecare.com.br";

export function getEmployeeWCode(fullName: string): string | null {
  const match = fullName.match(/^W(\d+)\b/i);
  return match ? `w${match[1]}` : null;
}

export function getEmployeeSiteUrl(fullName: string): string | null {
  const code = getEmployeeWCode(fullName);
  return code ? `${WECAREMIDIAS_BASE}/${code}` : null;
}

// A IA WeCare (iawecare.com.br) aparece para todo mundo no Portal. Quem tem
// codigo W abre o link com a referencia dela (a venda fica marcada no nome
// dela); quem nao tem (CEO, financeiro) abre o endereco principal.
export function getEmployeeAiUrl(fullName: string): string {
  const code = getEmployeeWCode(fullName);
  return code ? `${IAWECARE_BASE}/${code}` : IAWECARE_BASE;
}

// A Loja WeCare so reconhece a referencia por ?ref= na pagina inicial (nao
// tem rota /w1 configurada no site, so le o parametro via JS).
export function getEmployeeLojaUrl(fullName: string): string | null {
  const code = getEmployeeWCode(fullName);
  return code ? `${LOJAWECARE_BASE}/?ref=${code}` : null;
}
