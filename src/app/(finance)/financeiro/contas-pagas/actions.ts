"use server";

import { revalidatePath } from "next/cache";
import { enviarContaPaga, excluirContaPaga, getUrlContaPaga } from "@/lib/data/contas-pagas";

export async function enviarContaPagaAction(mesChave: string, formData: FormData) {
  const file = formData.get("file");
  const dataPagamento = formData.get("dataPagamento");
  if (!(file instanceof File) || file.size === 0) throw new Error("Selecione um arquivo.");
  if (typeof dataPagamento !== "string" || !dataPagamento) throw new Error("Informe a data do pagamento.");

  await enviarContaPaga({ mesChave, dataPagamento, file });
  revalidatePath("/financeiro/contas-pagas");
}

export async function baixarContaPagaAction(id: string) {
  return getUrlContaPaga(id);
}

export async function excluirContaPagaAction(id: string) {
  await excluirContaPaga(id);
  revalidatePath("/financeiro/contas-pagas");
}
