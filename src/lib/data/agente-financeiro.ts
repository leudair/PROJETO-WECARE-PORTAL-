import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { requireFinance } from "./auth";
import { dadosParaAgenteFinanceiro } from "./finance";

const SYSTEM_PROMPT = `Você é um assistente financeiro interno da WeCare, uma agência de marketing digital.
Responda só com base nos dados financeiros que estão abaixo, já lançados no sistema pela equipe.
Nunca invente número que não esteja nos dados. Se a pergunta pedir algo que não está nos dados, diga isso claramente em vez de supor.
Responda em português do Brasil, direto, sem travessão (use vírgula no lugar), em poucas frases.
Você não tem acesso a nenhuma outra informação da empresa além do que está listado abaixo, e não pode realizar nenhuma ação, só responder perguntas.`;

export async function perguntarAgenteFinanceiro(pergunta: string) {
  await requireFinance();

  if (!pergunta.trim()) throw new Error("Escreva uma pergunta.");
  if (pergunta.length > 2000) throw new Error("Pergunta muito longa.");

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("O agente ainda não foi configurado. Fala com o CEO pra adicionar a chave da IA.");
  }

  const dados = await dadosParaAgenteFinanceiro(6);
  const client = new Anthropic({ apiKey });

  const response = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Dados financeiros dos últimos meses, por mês e por funcionária:\n${dados}\n\nPergunta: ${pergunta}`,
      },
    ],
  });

  const textBlock = response.content.find((b): b is Anthropic.TextBlock => b.type === "text");
  return textBlock?.text ?? "Não consegui montar uma resposta.";
}
