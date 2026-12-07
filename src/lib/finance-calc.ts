// Calculo puro, sem banco nem auth — por isso sem "server-only": usado tanto
// no servidor (finance.ts) quanto direto no formulario de lancamento em
// lote, pra mostrar o lucro liquido calculado na hora, sem round-trip.

// Percentuais fixos do regime da empresa (Simples Nacional). Se a aliquota
// mudar de faixa um dia, so mexer aqui — o resto do calculo se ajusta sozinho.
export const TAX_RATE = 0.15; // imposto
export const COMMISSION_RATE = 0.025; // comissao
export const VARIABLE_RATE = 0.045; // demais custos variaveis (22% medio total - 15% - 2,5%)

export interface FinancialBreakdown {
  faturamento: number;
  custoOperacional: number;
  custoOperacionalPct: number;
  custoAnuncios: number;
  custoIA: number;
  imposto: number;
  comissao: number;
  variavel: number;
  saldoOperacao: number;
  lucroLiquido: number;
}

export function computeFinancials(input: {
  faturamento: number;
  custoOperacional: number;
  custoAnuncios: number;
  custoIA?: number;
}): FinancialBreakdown {
  const custoIA = input.custoIA ?? 0;
  const imposto = input.faturamento * TAX_RATE;
  const comissao = input.faturamento * COMMISSION_RATE;
  const variavel = input.faturamento * VARIABLE_RATE;
  const saldoOperacao = input.faturamento - input.custoOperacional - imposto - comissao - variavel;
  const lucroLiquido = saldoOperacao - input.custoAnuncios - custoIA;
  // ao contrario de imposto/comissao/variavel (percentuais fixos do regime),
  // esse aqui e' so informativo — mostra quanto do faturamento da semana foi
  // consumido pelo custo operacional, pra acompanhar se esta subindo ou
  // descendo semana a semana.
  const custoOperacionalPct = input.faturamento > 0 ? (input.custoOperacional / input.faturamento) * 100 : 0;

  return {
    faturamento: input.faturamento,
    custoOperacional: input.custoOperacional,
    custoOperacionalPct,
    custoAnuncios: input.custoAnuncios,
    custoIA,
    imposto,
    comissao,
    variavel,
    saldoOperacao,
    lucroLiquido,
  };
}
