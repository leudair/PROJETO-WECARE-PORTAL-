"use server";

import { perguntarAgenteFinanceiro } from "@/lib/data/agente-financeiro";

export type AgenteState = { resposta?: string; error?: string } | undefined;

export async function perguntarAgenteAction(_state: AgenteState, formData: FormData): Promise<AgenteState> {
  const pergunta = formData.get("pergunta");
  if (typeof pergunta !== "string" || !pergunta.trim()) {
    return { error: "Escreva uma pergunta." };
  }

  try {
    const resposta = await perguntarAgenteFinanceiro(pergunta);
    return { resposta };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Não foi possível responder agora." };
  }
}
