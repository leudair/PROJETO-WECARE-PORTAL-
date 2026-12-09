// Sem "server-only": importado tanto por Server Components quanto por
// formularios client-side (select de categoria).
//
// Lista das contas reais da empresa (pedido do financeiro) — "Notas fiscais"
// tambem recebe gasto avulso (ex: mercado) pra manter controle do quanto foi
// gasto fora das contas fixas. "Outros" fica so de curinga pro que nao
// encaixar em nenhuma das de cima.
export const DESPESA_CATEGORIAS = [
  "Aluguel da sala",
  "Celesc",
  "Medcenter",
  "Planos celulares",
  "Simples Nacional",
  "ByPonto",
  "FGTS",
  "Notas fiscais",
  "Receita Federal",
  "Outros",
] as const;
export type DespesaCategoria = (typeof DESPESA_CATEGORIAS)[number];
