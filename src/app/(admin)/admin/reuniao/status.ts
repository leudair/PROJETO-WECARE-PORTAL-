// Constantes de status da reuniao. Ficam fora de actions.ts porque um arquivo
// "use server" so pode exportar funcoes async (senao toda acao do painel quebra).
export const STATUS_OPTIONS = ["agendada", "confirmada", "concluida", "cancelada"] as const;
export type ReuniaoStatus = (typeof STATUS_OPTIONS)[number];
export const STATUS_LABEL: Record<ReuniaoStatus, string> = {
  agendada: "Agendada",
  confirmada: "Confirmada",
  concluida: "Concluída",
  cancelada: "Cancelada",
};
