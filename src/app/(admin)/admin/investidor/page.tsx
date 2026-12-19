import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { listFaturamentoMensalEmpresa } from "@/lib/data/admin";
import { investidor, visaoGeral } from "@/lib/data/portal";
import { todayInSaoPaulo } from "@/lib/date";
import { PageHeader } from "@/components/page-header";
import type { InvestidorSemana } from "@/lib/supabase/database.types";
import { SimuladorInvestidor } from "./simulador";

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function moeda(v: number) {
  return Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function dataCurta(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

function Pendente({ texto = "a definir" }: { texto?: string }) {
  return <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">{texto}</span>;
}

function Numero({ titulo, valor, antes, nota }: { titulo: string; valor: ReactNode; antes?: string; nota?: string }) {
  return (
    <div className="card-glass p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{titulo}</p>
      <div className="mt-2 text-2xl font-bold tabular-nums text-foreground">{valor}</div>
      {antes && <p className="mt-1 text-xs text-muted">semana anterior: {antes}</p>}
      {nota && <p className="mt-1 text-[11px] text-muted">{nota}</p>}
    </div>
  );
}

function pct(v: number | null) {
  return v === null ? null : `${Number(v).toLocaleString("pt-BR")}%`;
}

function retorno(s: InvestidorSemana) {
  return s.retorno_anuncio === null ? null : `R$ ${Number(s.retorno_anuncio).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}`;
}

// Area do Investidor: so o CEO. Gerente e vendedoras nao entram (a funcao do banco tambem recusa).
// O plano (divisao do aporte, cenarios) vem do banco, nao do codigo: o repositorio e publico.
export default async function InvestidorPage() {
  const profile = await requireAdmin();
  if (profile.role !== "admin") redirect("/admin");

  const hoje = todayInSaoPaulo();
  const [dados, visao, mensal] = await Promise.all([investidor(), visaoGeral(Number(hoje.slice(0, 4))), listFaturamentoMensalEmpresa()]);

  if (!dados) {
    return (
      <div className="space-y-6">
        <PageHeader title="Investidor" description="Não foi possível carregar os dados agora." />
      </div>
    );
  }

  const plano = dados.plano;
  const { ultima, anterior } = dados.semanas;
  const mesAtual = visao?.mes.atual;
  const mesAtualChave = hoje.slice(0, 7);
  const ultimoFechado = [...mensal].filter((m) => m.mes < mesAtualChave).pop();
  const diasNoMes = new Date(Number(hoje.slice(0, 4)), Number(hoje.slice(5, 7)), 0).getDate();
  const diaHoje = Number(hoje.slice(8, 10));
  const ritmoMes = mesAtual ? (mesAtual.faturamento / diaHoje) * diasNoMes : null;

  return (
    <div className="space-y-8">
      <PageHeader title="Investidor" description="A empresa hoje, os números de toda segunda e o plano do aporte, em linguagem simples." />

      {/* 1. Hoje */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-foreground">A empresa hoje</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {ultimoFechado && (
            <Numero
              titulo={`Faturamento de ${MESES[Number(ultimoFechado.mes.slice(5, 7)) - 1]} (último mês fechado)`}
              valor={moeda(ultimoFechado.faturamento)}
              nota="Fechamentos do Financeiro"
            />
          )}
          {mesAtual && (
            <Numero
              titulo={`${MESES[Number(mesAtualChave.slice(5, 7)) - 1]} até hoje (${dataCurta(mesAtual.ate)})`}
              valor={moeda(mesAtual.faturamento)}
              nota={`${mesAtual.vendas_qtd} vendas confirmadas pelo Financeiro, em tempo real`}
            />
          )}
          {ritmoMes !== null && (
            <Numero
              titulo="Se o mês seguir neste ritmo"
              valor={
                <span className="flex items-center gap-2">
                  {moeda(ritmoMes)} <Pendente texto="estimativa" />
                </span>
              }
              nota="Média por dia até hoje × dias do mês"
            />
          )}
        </div>
      </section>

      {/* 2. Os 5 numeros de toda segunda */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-foreground">Os 5 números de toda segunda</h2>
          <p className="text-xs text-muted">
            Semana de {dataCurta(ultima.de)} a {dataCurta(ultima.ate)} · regra do plano: relatório toda segunda-feira
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Numero
            titulo="Gasto em anúncio"
            valor={ultima.anuncios === null ? <Pendente texto="não lançado" /> : moeda(ultima.anuncios)}
            antes={anterior.anuncios === null ? "não lançado" : moeda(anterior.anuncios)}
            nota="Lançado no fechamento semanal do Financeiro"
          />
          <Numero
            titulo="Retorno do anúncio"
            valor={retorno(ultima) ?? <Pendente texto="sem anúncio lançado" />}
            antes={retorno(anterior) ?? "—"}
            nota="Vendas por R$ 1 de anúncio · mínimo do plano: R$ 2"
          />
          <Numero
            titulo="Faturamento"
            valor={moeda(ultima.faturamento)}
            antes={moeda(anterior.faturamento)}
            nota={`${ultima.vendas} vendas · ${ultima.clientes} clientes`}
          />
          <Numero
            titulo="Recompra"
            valor={pct(ultima.recompra_pct) ?? "—"}
            antes={pct(anterior.recompra_pct) ?? "—"}
            nota={`Clientes da semana que já tinham comprado antes${dados.base_recompra_desde ? ` (histórico desde ${dataCurta(dados.base_recompra_desde)})` : ""}`}
          />
          <Numero
            titulo="Saldo das contas"
            valor={<Pendente texto="a conectar" />}
            nota="Entra quando os bancos forem ligados ao painel"
          />
        </div>
      </section>

      {!plano ? (
        <p className="text-sm text-muted">Plano de investimento ainda não cadastrado.</p>
      ) : (
        <>
          {/* 3. Simulador */}
          <SimuladorInvestidor
            cenarios={plano.cenarios}
            valorPadrao={plano.aporte.valor}
            participacaoPadrao={plano.aporte.participacao_pct}
            distribuicaoPadrao={plano.aporte.distribuicao_lucro_pct}
            estabilizaMeses={plano.estabiliza_meses}
            metaPayback={plano.meta_payback}
          />

          {/* 4. O aporte */}
          <section className="card-glass space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="text-base font-bold text-foreground">O aporte</h2>
              <p className="text-xs text-muted">{plano.aporte.formato}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Numero titulo="Valor" valor={moeda(plano.aporte.valor)} />
              <Numero titulo="Participação" valor={`${plano.aporte.participacao_pct}%`} nota={plano.aporte.retorno} />
              <Numero
                titulo="Valor da empresa"
                valor={moeda(plano.aporte.valor_empresa_depois)}
                nota={`Antes do aporte: ${moeda(plano.aporte.valor_empresa_antes)}`}
              />
              <Numero
                titulo="Lucro distribuído"
                valor={plano.aporte.distribuicao_lucro_pct === null ? <Pendente /> : `${plano.aporte.distribuicao_lucro_pct}%`}
                nota={plano.aporte.distribuicao_nota}
              />
            </div>
          </section>

          {/* 5. Para onde vai o dinheiro */}
          <section className="card-glass space-y-4 p-5 sm:p-6">
            <h2 className="text-base font-bold text-foreground">Para onde vai o {moeda(plano.aporte.valor)}</h2>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/5">
              {plano.destino.map((d, i) => (
                <div
                  key={d.area}
                  title={`${d.area}: ${d.pct}%`}
                  style={{ width: `${d.pct}%`, opacity: 1 - i * 0.08 }}
                  className="h-full bg-gradient-to-r from-[#c9a227] to-[#f06478]"
                />
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="text-left text-xs text-muted">
                  <tr>
                    <th className="pb-2">Área</th>
                    <th className="pb-2 text-right">Valor</th>
                    <th className="pb-2 text-right">%</th>
                    <th className="pb-2 pl-4">Como funciona</th>
                    <th className="pb-2 pl-4">Retorno esperado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {plano.destino.map((d) => (
                    <tr key={d.area}>
                      <td className="py-2.5 font-semibold text-foreground">{d.area}</td>
                      <td className="py-2.5 text-right tabular-nums text-foreground">{moeda(d.valor)}</td>
                      <td className="py-2.5 text-right tabular-nums text-muted">{d.pct}%</td>
                      <td className="py-2.5 pl-4 text-xs text-muted">{d.como}</td>
                      <td className="py-2.5 pl-4 text-xs text-muted">
                        {d.retorno} {/a definir/i.test(d.retorno) && <Pendente />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted">{plano.empate_anuncio}</p>
          </section>

          {/* 6. Etapas de liberacao */}
          <section className="card-glass space-y-4 p-5 sm:p-6">
            <h2 className="text-base font-bold text-foreground">Quando o dinheiro é liberado</h2>
            <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {plano.etapas.map((e) => (
                <li key={e.etapa} className="rounded-2xl border border-border bg-white/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {/^\d+$/.test(e.etapa) ? `Etapa ${e.etapa}` : e.etapa} · {e.quando}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{e.libera}</p>
                  <p className="mt-1 text-xs text-muted">Condição: {e.condicao}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* 7. Regras e pendencias */}
          <section className="grid gap-4 lg:grid-cols-2">
            <div className="card-glass space-y-3 p-5">
              <h2 className="text-base font-bold text-foreground">Regras de controle</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
                {plano.regras.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="card-glass space-y-3 p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                Pontos em aberto <Pendente texto={`${plano.pendentes.length}`} />
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
                {plano.pendentes.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </section>

          <p className="text-[11px] text-muted">Fonte do plano: {plano.fonte}. Projeções não são garantia de resultado.</p>
        </>
      )}
    </div>
  );
}
