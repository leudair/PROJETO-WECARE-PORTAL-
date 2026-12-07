// Sem "server-only": importado tanto por Server Components quanto por
// formularios client-side (select de categoria).
export const DESPESA_CATEGORIAS = [
  "Aluguel",
  "Energia",
  "Água",
  "Internet",
  "Ferramentas e Softwares",
  "Fornecedores",
  "Marketing",
  "Equipe",
  "Equipamentos",
  "Impostos e Taxas",
  "Outros",
] as const;
export type DespesaCategoria = (typeof DESPESA_CATEGORIAS)[number];
