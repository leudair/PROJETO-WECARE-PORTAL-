import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type {
  ContagemCores,
  ContatoCor,
  CorContato,
  CustoIa,
  Database,
  LembretesTelegram,
  MinhasVendas as MinhasVendasDados,
  PagamentosLinks,
  PainelVendedora,
  PortalResumo,
  VisaoGeral,
  Investidor,
  EquipeResumo,
} from "@/lib/supabase/database.types";
import { todayInSaoPaulo } from "@/lib/date";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Expediente = Database["public"]["Tables"]["portal_expediente"]["Row"];
export type RelatorioDia = Database["public"]["Tables"]["portal_relatorio_dia"]["Row"];

// Mensagens em portugues para os codigos de retorno das funcoes do banco.
export const MENSAGEM_ERRO: Record<string, string> = {
  codigo_errado: "Código errado. Depois de 5 erros seguidos, ele trava por 15 minutos.",
  codigo_bloqueado: "Código travado por 15 minutos depois de 5 erros. Tente mais tarde.",
  codigo_invalido: "O código precisa ter de 4 a 8 números.",
  sem_codigo: "Você ainda não criou seu código de assinatura.",
  dia_nao_aberto: "O dia ainda não foi aberto.",
  dia_ja_fechado: "O dia de hoje já foi fechado e assinado.",
  relatorio_ja_assinado: "Esse relatório já foi assinado.",
  sem_permissao: "Sem permissão para isso.",
  sem_telegram: "Ela ainda não ligou o Telegram (bot de avisos). Os cards não têm para onde ir.",
  sem_cadastro: "Essa pessoa não tem cadastro de vendedora (código W).",
};

export function mensagemDeErro(codigo: string | null | undefined): string {
  if (!codigo) return "Não foi possível concluir. Tente novamente.";
  for (const chave of Object.keys(MENSAGEM_ERRO)) {
    if (codigo.includes(chave)) return MENSAGEM_ERRO[chave];
  }
  return "Não foi possível concluir. Tente novamente.";
}

// null = a funcao do banco nao respondeu (ex.: migration ainda nao aplicada).
// Nesse caso o painel NAO trava, para ninguem ficar sem acesso por erro.
export const temCodigo = cache(async (): Promise<boolean | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_tem_codigo");
  if (error) return null;
  return Boolean(data);
});

export const expedienteDeHoje = cache(async (profileId: string): Promise<Expediente | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("portal_expediente")
    .select("*")
    .eq("profile_id", profileId)
    .eq("dia", todayInSaoPaulo())
    .maybeSingle();
  return data;
});

export async function resumoVendedora(profileId: string, de: string, ate: string): Promise<PortalResumo | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_resumo_vendedora", { p_profile: profileId, p_de: de, p_ate: ate });
  if (error) return null;
  return data;
}

export async function relatorioDeHoje(profileId: string): Promise<RelatorioDia | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("portal_relatorio_dia")
    .select("*")
    .eq("profile_id", profileId)
    .eq("dia", todayInSaoPaulo())
    .maybeSingle();
  return data;
}

export async function relatoriosDaVendedora(profileId: string, limite = 30): Promise<RelatorioDia[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("portal_relatorio_dia")
    .select("*")
    .eq("profile_id", profileId)
    .order("dia", { ascending: false })
    .limit(limite);
  return data ?? [];
}

export async function expedientesDaVendedora(profileId: string, limite = 30): Promise<Expediente[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("portal_expediente")
    .select("*")
    .eq("profile_id", profileId)
    .order("dia", { ascending: false })
    .limit(limite);
  return data ?? [];
}

export interface StatusEquipe {
  profile: Profile;
  expediente: Expediente | null;
  relatorio: RelatorioDia | null;
}

// Uma linha por funcionaria com o status de hoje (abriu, fechou, gerente assinou).
export async function statusDaEquipeHoje(): Promise<StatusEquipe[]> {
  const supabase = await createClient();
  const hoje = todayInSaoPaulo();
  const [{ data: perfis }, { data: expedientes }, { data: relatorios }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "employee").order("full_name"),
    supabase.from("portal_expediente").select("*").eq("dia", hoje),
    supabase.from("portal_relatorio_dia").select("*").eq("dia", hoje),
  ]);
  return (perfis ?? []).map((profile) => ({
    profile,
    expediente: expedientes?.find((e) => e.profile_id === profile.id) ?? null,
    relatorio: relatorios?.find((r) => r.profile_id === profile.id) ?? null,
  }));
}

export async function relatoriosPendentesGerente(): Promise<(RelatorioDia & { nome: string })[]> {
  const supabase = await createClient();
  const [{ data: relatorios }, { data: perfis }] = await Promise.all([
    supabase
      .from("portal_relatorio_dia")
      .select("*")
      .is("gerente_assinado_em", null)
      .order("dia", { ascending: false })
      .limit(100),
    supabase.from("profiles").select("id, full_name"),
  ]);
  return (relatorios ?? []).map((r) => ({
    ...r,
    nome: perfis?.find((p) => p.id === r.profile_id)?.full_name ?? "—",
  }));
}

export function formatarHora(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export const CORES: { cor: CorContato; label: string; descricao: string; classe: string }[] = [
  { cor: "verde", label: "Fiéis", descricao: "Compraram 2 vezes ou mais", classe: "text-green-400" },
  { cor: "azul", label: "Compraram e sumiram", descricao: "Uma compra só, reativar", classe: "text-sky-400" },
  { cor: "amarelo", label: "Engajados", descricao: "Conversaram e não compraram", classe: "text-yellow-400" },
  { cor: "cinza", label: "Sumiram", descricao: "Responderam e sumiram, oferecer preço", classe: "text-zinc-400" },
];

// null = funcao do banco ainda nao existe (migration 0013 nao aplicada).
export async function contagemCores(profileId: string): Promise<ContagemCores | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_contatos_por_cor", { p_profile: profileId });
  if (error) return null;
  return data;
}

export async function listaContatosCor(profileId: string, cor: CorContato, limite = 100): Promise<ContatoCor[]> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("portal_lista_contatos_cor", { p_profile: profileId, p_cor: cor, p_limite: limite });
  return data ?? [];
}

export async function vendedoras(): Promise<Profile[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("role", "employee").order("full_name");
  // Ordem W1, W2, ... W11 pelo numero, nao alfabetica.
  return (data ?? []).sort((a, b) => {
    const na = Number(a.full_name.match(/^W(\d+)/i)?.[1] ?? 999);
    const nb = Number(b.full_name.match(/^W(\d+)/i)?.[1] ?? 999);
    return na - nb || a.full_name.localeCompare(b.full_name);
  });
}

// Cards de lembrete do Telegram (recebidos, abertos, "Ja chamei").
// null = funcao do banco ainda nao existe ou ela nao esta no cadastro do bot.
// null = funcao do banco ainda nao existe (migration 0016 nao aplicada) ou a
// pessoa nao esta ligada a um codigo de vendedora. A tela so esconde o bloco.
export async function pagamentosLinks(profileId: string, de: string, ate: string, limite = 100): Promise<PagamentosLinks | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_pagamentos_links", { p_profile: profileId, p_de: de, p_ate: ate, p_limite: limite });
  if (error) return null;
  return data;
}

export async function lembretesTelegram(profileId: string, dias = 30, limite = 50): Promise<LembretesTelegram | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_lembretes_telegram", { p_profile: profileId, p_dias: dias, p_limite: limite });
  if (error) return null;
  return data;
}

// ---- Painel da vendedora (migration 0018) ----

// Periodos do painel: dias corridos de hoje para tras. "Hoje" = 1 dia.
export const PERIODOS_PAINEL = [
  { chave: "hoje", label: "Hoje", dias: 1 },
  { chave: "7", label: "7 dias", dias: 7 },
  { chave: "15", label: "15 dias", dias: 15 },
  { chave: "30", label: "30 dias", dias: 30 },
] as const;

export type PeriodoPainel = (typeof PERIODOS_PAINEL)[number];

export function periodoPainel(chave: string | undefined, padrao: PeriodoPainel["chave"] = "hoje"): PeriodoPainel {
  return PERIODOS_PAINEL.find((p) => p.chave === chave) ?? PERIODOS_PAINEL.find((p) => p.chave === padrao)!;
}

export async function painelVendedora(profileId: string, dias: number): Promise<PainelVendedora | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_painel_vendedora", { p_profile: profileId, p_dias: dias });
  if (error) return null;
  return data;
}

export async function minhasVendas(profileId: string, dias: number): Promise<MinhasVendasDados | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_minhas_vendas", { p_profile: profileId, p_dias: dias });
  if (error) return null;
  return data;
}

export async function custoIa(de: string, ate: string): Promise<CustoIa | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_custo_ia", { p_de: de, p_ate: ate });
  if (error) return null;
  return data;
}

// Visao geral do CEO: mes atual x mesmas datas do mes anterior, custos por mes e ranking por pessoa no ano.
export async function visaoGeral(ano: number): Promise<VisaoGeral | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_visao_geral", { p_ano: ano });
  if (error) return null;
  return data;
}

// Area do Investidor: so o CEO (a funcao do banco recusa gerente e vendedora).
export async function investidor(): Promise<Investidor | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_investidor");
  if (error) return null;
  return data;
}

// Central da equipe: vendas do mes x mesmas datas do mes anterior, custo de IA e atividade.
export async function equipeResumo(): Promise<EquipeResumo | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_equipe_resumo");
  if (error) return null;
  return data;
}
