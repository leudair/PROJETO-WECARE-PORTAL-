"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/data/auth";
import { mensagemDeErro } from "@/lib/data/portal";
import type { CardsTelegramResultado } from "@/lib/supabase/database.types";

// Cards no Telegram para todos os clientes de um filtro (vendas ou links nao pagos).
// Quem pode: a propria vendedora ou admin. Quem decide isso e o banco
// (portal_cards_telegram checa o login), nao esta tela.
const Entrada = z.object({
  profileId: z.uuid(),
  dias: z.number().int().min(1).max(90),
  grupo: z.enum(["vendas", "nao_pagos"]),
});

export type CardsResposta = { ok: true; dados: CardsTelegramResultado } | { ok: false; erro: string };

async function chamar(entrada: unknown, confirmar: boolean): Promise<CardsResposta> {
  await requireProfile();
  const e = Entrada.safeParse(entrada);
  if (!e.success) return { ok: false, erro: "Pedido inválido." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_cards_telegram", {
    p_profile: e.data.profileId,
    p_dias: e.data.dias,
    p_grupo: e.data.grupo,
    p_confirmar: confirmar,
  });
  if (error || !data) return { ok: false, erro: mensagemDeErro(error?.message) };
  if (confirmar) revalidatePath("/", "layout");
  return { ok: true, dados: data };
}

export async function previaCardsAction(entrada: { profileId: string; dias: number; grupo: "vendas" | "nao_pagos" }) {
  return chamar(entrada, false);
}

export async function enviarCardsAction(entrada: { profileId: string; dias: number; grupo: "vendas" | "nao_pagos" }) {
  return chamar(entrada, true);
}
