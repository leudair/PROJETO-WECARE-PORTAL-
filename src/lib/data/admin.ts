import "server-only";
import * as z from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./auth";
import { todayInSaoPaulo } from "@/lib/date";
import { DEFAULT_LEAD_INTEREST_VALUE } from "./contacts";
import { CRM_HISTORICO_GRUPOS, type CrmHistoricoGrupo } from "./crm-shared";

export { CRM_HISTORICO_GRUPOS, type CrmHistoricoGrupo };

export type SummaryPeriod = "today" | "7d" | "all";

// a partir de quantos reenvios seguidos sem resposta um contato fica
// destacado como "esfriando" na Visao Geral
export const UNANSWERED_STREAK_ALERT = 3;

// filtra pela data PRETENDIDA do lembrete (scheduled_for), nao pelo horario
// exato do envio — assim "hoje" bate com o que o admin espera ver.
function periodFloor(period: SummaryPeriod): string | null {
  const today = todayInSaoPaulo();
  if (period === "today") return today;
  if (period === "7d") {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 6);
    return d.toISOString().slice(0, 10);
  }
  return null;
}

export async function listOverview(period: SummaryPeriod = "today") {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: contacts, error: contactsError }, { data: dispatches, error: dispatchesError }, { data: profiles, error: profilesError }] =
    await Promise.all([
      supabase.from("contacts").select("*").order("next_contact_date", { ascending: true }),
      supabase.from("reminder_dispatches").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("full_name", { ascending: true }),
    ]);

  if (contactsError) throw contactsError;
  if (dispatchesError) throw dispatchesError;
  if (profilesError) throw profilesError;

  const profileById = new Map(profiles.map((p) => [p.id, p]));

  // ultima linha de reminder_dispatches por contato (ja veio ordenado desc)
  const latestDispatchByContact = new Map<string, (typeof dispatches)[number]>();
  for (const dispatch of dispatches) {
    if (!latestDispatchByContact.has(dispatch.contact_id)) {
      latestDispatchByContact.set(dispatch.contact_id, dispatch);
    }
  }

  // quantos disparos "sent" seguidos sem virar "replied" pra cada contato.
  // Como o cron so reenvia enquanto contacts.status continua 'pending' (o
  // webhook marca 'done' assim que o funcionario responde), nunca existe um
  // "sent" depois de um "replied" pro mesmo contato — entao basta contar.
  const unansweredStreakByContact = new Map<string, number>();
  for (const dispatch of dispatches) {
    if (dispatch.status !== "sent") continue;
    unansweredStreakByContact.set(dispatch.contact_id, (unansweredStreakByContact.get(dispatch.contact_id) ?? 0) + 1);
  }

  const rows = contacts.map((contact) => ({
    contact,
    owner: profileById.get(contact.owner_id) ?? null,
    latestDispatch: latestDispatchByContact.get(contact.id) ?? null,
    unansweredStreak: unansweredStreakByContact.get(contact.id) ?? 0,
  }));

  // taxa de resposta por funcionario: quantos lembretes enviados de fato
  // chegaram vs quantos foram respondidos (webhook da Z-API marcou "replied").
  // Filtrado pelo periodo escolhido (hoje / 7 dias / total).
  const floor = periodFloor(period);
  const dispatchesInPeriod = floor ? dispatches.filter((d) => d.scheduled_for >= floor) : dispatches;

  const statsByEmployee = new Map<string, { sent: number; replied: number; failed: number }>();
  for (const dispatch of dispatchesInPeriod) {
    const stats = statsByEmployee.get(dispatch.employee_id) ?? { sent: 0, replied: 0, failed: 0 };
    if (dispatch.status === "failed") stats.failed += 1;
    else stats.sent += 1;
    if (dispatch.status === "replied") stats.replied += 1;
    statsByEmployee.set(dispatch.employee_id, stats);
  }

  const responseSummary = profiles
    .filter((p) => p.role === "employee")
    .map((employee) => {
      const stats = statsByEmployee.get(employee.id) ?? { sent: 0, replied: 0, failed: 0 };
      return {
        employee,
        sent: stats.sent,
        replied: stats.replied,
        pending: stats.sent - stats.replied,
        failed: stats.failed,
        responseRate: stats.sent > 0 ? stats.replied / stats.sent : null,
      };
    })
    .sort((a, b) => b.sent - a.sent);

  // "dinheiro na mesa": soma do valor de interesse dos leads ainda nao
  // convertidos, por funcionario — sinaliza quem esta convertendo pior.
  const moneyOnTableByEmployee = new Map<string, { total: number; count: number }>();
  for (const contact of contacts) {
    if (contact.contact_type !== "lead" || contact.converted) continue;
    const current = moneyOnTableByEmployee.get(contact.owner_id) ?? { total: 0, count: 0 };
    current.total += contact.lead_interest_value ?? DEFAULT_LEAD_INTEREST_VALUE;
    current.count += 1;
    moneyOnTableByEmployee.set(contact.owner_id, current);
  }

  const moneyOnTable = profiles
    .filter((p) => p.role === "employee")
    .map((employee) => {
      const stats = moneyOnTableByEmployee.get(employee.id) ?? { total: 0, count: 0 };
      return { employee, total: stats.total, count: stats.count };
    })
    .filter((row) => row.count > 0)
    .sort((a, b) => b.total - a.total);

  return { rows, profiles, responseSummary, moneyOnTable, period };
}

// resumo por funcionario pra Visao Geral — so contagens, sem carregar todo
// mundo de uma vez. Clicar no funcionario abre a lista paginada dele.
export async function listEmployeeContactSummaries() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: contacts, error: contactsError }, { data: profiles, error: profilesError }] = await Promise.all([
    supabase.from("contacts").select("id, owner_id, contact_type, converted"),
    supabase.from("profiles").select("*").eq("role", "employee").order("full_name", { ascending: true }),
  ]);

  if (contactsError) throw contactsError;
  if (profilesError) throw profilesError;

  const statsByOwner = new Map<string, { total: number; leads: number; clientes: number }>();
  for (const contact of contacts) {
    const current = statsByOwner.get(contact.owner_id) ?? { total: 0, leads: 0, clientes: 0 };
    current.total += 1;
    if (contact.contact_type === "lead") current.leads += 1;
    else current.clientes += 1;
    statsByOwner.set(contact.owner_id, current);
  }

  return profiles.map((employee) => {
    const stats = statsByOwner.get(employee.id) ?? { total: 0, leads: 0, clientes: 0 };
    return { employee, ...stats };
  });
}

const CONTACTS_PAGE_SIZE = 20;

// lista paginada dos contatos de UM funcionario (20 por pagina) — usada na
// pagina de detalhe aberta ao clicar num funcionario na Visao Geral.
export async function listEmployeeContactsPaginated(employeeId: string, page: number) {
  await requireAdmin();
  const supabase = await createClient();

  const safePage = Math.max(1, page);
  const from = (safePage - 1) * CONTACTS_PAGE_SIZE;
  const to = from + CONTACTS_PAGE_SIZE - 1;

  const [
    { data: employee, error: employeeError },
    { data: contacts, error: contactsError, count },
    { data: dispatches, error: dispatchesError },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", employeeId).maybeSingle(),
    supabase
      .from("contacts")
      .select("*", { count: "exact" })
      .eq("owner_id", employeeId)
      .order("next_contact_date", { ascending: true })
      .range(from, to),
    supabase
      .from("reminder_dispatches")
      .select("*")
      .eq("employee_id", employeeId)
      .order("created_at", { ascending: false }),
  ]);

  if (employeeError) throw employeeError;
  if (contactsError) throw contactsError;
  if (dispatchesError) throw dispatchesError;
  if (!employee) throw new Error("Funcionário não encontrado.");

  const latestDispatchByContact = new Map<string, (typeof dispatches)[number]>();
  for (const dispatch of dispatches) {
    if (!latestDispatchByContact.has(dispatch.contact_id)) {
      latestDispatchByContact.set(dispatch.contact_id, dispatch);
    }
  }

  const unansweredStreakByContact = new Map<string, number>();
  for (const dispatch of dispatches) {
    if (dispatch.status !== "sent") continue;
    unansweredStreakByContact.set(dispatch.contact_id, (unansweredStreakByContact.get(dispatch.contact_id) ?? 0) + 1);
  }

  const rows = contacts.map((contact) => ({
    contact,
    latestDispatch: latestDispatchByContact.get(contact.id) ?? null,
    unansweredStreak: unansweredStreakByContact.get(contact.id) ?? 0,
  }));

  const totalCount = count ?? 0;

  return {
    employee,
    rows,
    page: safePage,
    pageSize: CONTACTS_PAGE_SIZE,
    totalCount,
    totalPages: Math.max(1, Math.ceil(totalCount / CONTACTS_PAGE_SIZE)),
  };
}

// Filtros da tela /admin/crm (opcoes pros seletores: vendedoras e tags em uso).
export async function listCrmFilterOptions() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: employees, error: employeesError }, { data: tagRows, error: tagsError }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "employee").order("full_name", { ascending: true }),
    supabase.from("contacts").select("tags"),
  ]);

  if (employeesError) throw employeesError;
  if (tagsError) throw tagsError;

  const tagSet = new Set<string>();
  for (const row of tagRows) for (const tag of row.tags ?? []) tagSet.add(tag);

  return { employees, tags: Array.from(tagSet).sort() };
}

export type CrmFilters = {
  ownerId?: string;
  contactType?: "cliente" | "lead";
  tag?: string;
  search?: string;
};

const CRM_PAGE_SIZE = 25;

// Lista de contatos pra tela /admin/crm — visao unica de todas as vendedoras,
// com as tags (faixa de valor etc.) e as notas gravadas pelos pedidos
// automaticos (wa-crm / wa-ia / zapi-ia). Paginada porque o volume migrado
// do PipeRun e grande (milhares de contatos).
export async function listCrmContacts(filters: CrmFilters, page: number) {
  await requireAdmin();
  const supabase = await createClient();

  const safePage = Math.max(1, page);
  const from = (safePage - 1) * CRM_PAGE_SIZE;
  const to = from + CRM_PAGE_SIZE - 1;

  let query = supabase.from("contacts").select("*", { count: "exact" });
  if (filters.ownerId) query = query.eq("owner_id", filters.ownerId);
  if (filters.contactType) query = query.eq("contact_type", filters.contactType);
  if (filters.tag) query = query.contains("tags", [filters.tag]);
  if (filters.search) {
    // tira virgula/parenteses/% pra nao escapar do filtro .or() do PostgREST
    const safe = filters.search.replace(/[,()%]/g, "").trim();
    if (safe) query = query.or(`name.ilike.%${safe}%,phone.ilike.%${safe}%`);
  }

  const { data: contacts, error, count } = await query
    .order("updated_at", { ascending: false })
    .range(from, to);
  if (error) throw error;

  const ownerIds = [...new Set(contacts.map((c) => c.owner_id))];
  const contactIds = contacts.map((c) => c.id);

  const [{ data: owners, error: ownersError }, { data: notes, error: notesError }] = await Promise.all([
    ownerIds.length
      ? supabase.from("profiles").select("*").in("id", ownerIds)
      : Promise.resolve({ data: [], error: null }),
    contactIds.length
      ? supabase.from("contact_notes").select("*").in("contact_id", contactIds).order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (ownersError) throw ownersError;
  if (notesError) throw notesError;

  const ownerById = new Map(owners.map((o) => [o.id, o]));
  const notesByContact = new Map<string, typeof notes>();
  for (const note of notes) {
    const list = notesByContact.get(note.contact_id) ?? [];
    list.push(note);
    notesByContact.set(note.contact_id, list);
  }

  const rows = contacts.map((contact) => ({
    contact,
    owner: ownerById.get(contact.owner_id) ?? null,
    notes: notesByContact.get(contact.id) ?? [],
  }));

  const totalCount = count ?? 0;

  return {
    rows,
    page: safePage,
    pageSize: CRM_PAGE_SIZE,
    totalCount,
    totalPages: Math.max(1, Math.ceil(totalCount / CRM_PAGE_SIZE)),
  };
}

// As 4 colunas do board /admin/crm — pelos grupos reais da classificacao
// oficial (crm_classificacao), carregada so pras vendedoras cujo numero ja
// migrou pra API oficial do WhatsApp (W1 e W11 por enquanto). Quem ainda nao
// migrou cai no fallback da tabela antiga (contacts, migrada do PipeRun, com
// as tags manuais de engajamento) ate a classificacao oficial chegar nela
// tambem — por isso o "cliente parado" nao tem equivalente antigo: esse
// sistema nunca classificou cliente que esfriou, so quem tava ativo.
export const CRM_BOARD_COLUMNS = [
  { key: "cliente_engajado", label: "Clientes engajados", color: "#ffd24a", grupos: ["cliente engajado"], oldTags: ["Cliente frequente", "Cliente recente (60 dias)"] },
  { key: "cliente_parado", label: "Clientes parados", color: "#ff7a59", grupos: ["cliente parado"], oldTags: [] as string[] },
  { key: "lead_engajado", label: "Leads engajados", color: "#8c5cff", grupos: ["lead engajado"], oldTags: ["Lead engajado (60 dias)"] },
  { key: "lead_nao_engajado", label: "Leads não engajados", color: "#6c6d82", grupos: ["lead não engajado"], oldTags: ["Lead não engajado"] },
] as const;

// Limite de cards renderizados por coluna — "cliente parado" sozinho tem
// mais de 20 mil linhas pra uma unica vendedora migrada, e sem limite isso
// travaria o board no navegador. Ordenado pela mensagem mais recente, entao
// o corte deixa de fora so quem esfriou ha mais tempo (menos prioritario
// pra reengajar agora).
const CRM_CARDS_POR_COLUNA = 400;

// Pelo DDI do telefone — cobre os países que o Leudair mais vê vindo do
// anúncio (EUA, Canadá, Portugal e o resto da Europa). +1 é compartilhado
// por EUA e Canadá (não dá pra separar só pelo DDI), por isso o rótulo junto.
// Checar do prefixo mais longo pro mais curto, senao "55" bateria antes de "595".
const PAISES: { ddi: string; nome: string; bandeira: string; europa?: boolean }[] = [
  { ddi: "351", nome: "Portugal", bandeira: "🇵🇹", europa: true },
  { ddi: "353", nome: "Irlanda", bandeira: "🇮🇪", europa: true },
  { ddi: "352", nome: "Luxemburgo", bandeira: "🇱🇺", europa: true },
  { ddi: "595", nome: "Paraguai", bandeira: "🇵🇾" },
  { ddi: "598", nome: "Uruguai", bandeira: "🇺🇾" },
  { ddi: "971", nome: "Emirados Árabes", bandeira: "🇦🇪" },
  { ddi: "55", nome: "Brasil", bandeira: "🇧🇷" },
  { ddi: "54", nome: "Argentina", bandeira: "🇦🇷" },
  { ddi: "56", nome: "Chile", bandeira: "🇨🇱" },
  { ddi: "57", nome: "Colômbia", bandeira: "🇨🇴" },
  { ddi: "39", nome: "Itália", bandeira: "🇮🇹", europa: true },
  { ddi: "34", nome: "Espanha", bandeira: "🇪🇸", europa: true },
  { ddi: "44", nome: "Reino Unido", bandeira: "🇬🇧", europa: true },
  { ddi: "33", nome: "França", bandeira: "🇫🇷", europa: true },
  { ddi: "49", nome: "Alemanha", bandeira: "🇩🇪", europa: true },
  { ddi: "61", nome: "Austrália", bandeira: "🇦🇺" },
  { ddi: "1", nome: "Estados Unidos/Canadá", bandeira: "🇺🇸" },
];
function paisDoTelefone(phone: string) {
  const digitos = phone.replace(/\D/g, "");
  for (const p of PAISES) if (digitos.startsWith(p.ddi)) return p;
  return { ddi: "", nome: "Outro país", bandeira: "🌍", europa: false };
}

type CrmRawCard = {
  id: string;
  name: string;
  phone: string;
  ownerId: string;
  ownerName: string;
  value: number | null;
  referenceDate: string;
  tags: string[];
  note: string | null;
};

export async function listCrmBoard() {
  await requireAdmin();
  const supabase = await createClient();
  const admin = createAdminClient();

  const [{ data: funcionarios, error: funcError }, { data: profiles, error: profilesError }] = await Promise.all([
    admin.from("wa_funcionarios").select("codigo, nome, profile_id").not("profile_id", "is", null),
    supabase.from("profiles").select("id, full_name"),
  ]);
  if (funcError) throw funcError;
  if (profilesError) throw profilesError;

  const nomeDoProfile = new Map(profiles.map((p) => [p.id, p.full_name]));
  const codigoParaProfile = new Map(
    funcionarios.filter((f): f is typeof f & { codigo: string } => f.codigo != null).map((f) => [f.codigo, f.profile_id as string]),
  );

  // "Migrada" = tem gente de verdade em crm_classificacao, nao so cadastro
  // em wa_funcionarios — senao uma vendedora que ainda nao subiu o numero
  // pro oficial cairia num limbo (excluida do fallback antigo sem ter dado
  // nenhum na tabela nova).
  const candidatos = [...codigoParaProfile.keys()];
  const existemPorCodigo = await Promise.all(
    candidatos.map(async (codigo) => {
      const { count, error } = await admin.from("crm_classificacao").select("*", { count: "exact", head: true }).eq("codigo_vendedora", codigo);
      if (error) throw error;
      return [codigo, (count ?? 0) > 0] as const;
    }),
  );
  const codigosMigrados = existemPorCodigo.filter(([, existe]) => existe).map(([codigo]) => codigo);
  const profileIdsMigrados = new Set(codigosMigrados.map((c) => codigoParaProfile.get(c)!));

  const cardsPorColuna = new Map<string, CrmRawCard[]>();

  // Fonte nova: crm_classificacao, so pras vendedoras ja migradas pro numero
  // oficial. Uma query por coluna (em vez de trazer tudo de uma vez) pra
  // poder ordenar pela mensagem mais recente e limitar o tanto de linhas.
  if (codigosMigrados.length > 0) {
    for (const col of CRM_BOARD_COLUMNS) {
      const { data: rows, error } = await admin
        .from("crm_classificacao")
        .select("codigo_vendedora, telefone, nome_novo, nome_antigo, detalhe, ultima_msg, ultima_msg_cliente, data_compra, data_referencia, comprou_6_meses, qtd_compras")
        .in("codigo_vendedora", codigosMigrados)
        .in("grupo_historico", [...col.grupos])
        .order("ultima_msg_cliente", { ascending: false, nullsFirst: false })
        .limit(CRM_CARDS_POR_COLUNA);
      if (error) throw error;

      cardsPorColuna.set(
        col.key,
        rows.map((r, idx) => {
          const ownerId = codigoParaProfile.get(r.codigo_vendedora) ?? "";
          const referencia = r.ultima_msg_cliente ?? r.ultima_msg ?? r.data_compra ?? r.data_referencia;
          const tags: string[] = [];
          if (r.comprou_6_meses) tags.push(r.qtd_compras ? `Comprou ${r.qtd_compras}x` : "Já comprou");
          return {
            id: `${r.codigo_vendedora}:${r.telefone}:${idx}`,
            name: r.nome_novo || r.nome_antigo || "",
            phone: r.telefone,
            ownerId,
            ownerName: nomeDoProfile.get(ownerId) ?? r.codigo_vendedora,
            value: null,
            referenceDate: (referencia ? String(referencia) : new Date().toISOString()).slice(0, 10),
            tags,
            note: r.detalhe,
          };
        }),
      );
    }
  }

  // Fonte antiga: contacts (migrada do PipeRun), so pra quem ainda nao
  // migrou o numero pra API oficial — fica como reserva ate la.
  const [{ data: contacts, error: contactsError }, { data: notes, error: notesError }] = await Promise.all([
    supabase.from("contacts").select("*"),
    // busca TODAS as notas em vez de filtrar por .in(contactIds) — o board
    // pode trazer mais de mil contatos, e um .in() com tantos ids gera uma
    // URL longa demais e o PostgREST responde 400 (foi o que quebrou a tela
    // em produção). A tabela contact_notes é pequena, então não pesa.
    supabase.from("contact_notes").select("*").order("created_at", { ascending: false }),
  ]);
  if (contactsError) throw contactsError;
  if (notesError) throw notesError;

  const contactsAntigos = contacts.filter((c) => !profileIdsMigrados.has(c.owner_id));
  const latestNoteByContact = new Map<string, string>();
  for (const note of notes) if (!latestNoteByContact.has(note.contact_id)) latestNoteByContact.set(note.contact_id, note.content);

  const idsAntigosVistos = new Set<string>();
  for (const col of CRM_BOARD_COLUMNS) {
    if (col.oldTags.length === 0) continue;
    const lista = contactsAntigos
      .filter((c) => col.oldTags.some((t) => c.tags.includes(t)))
      .map((c): CrmRawCard => {
        idsAntigosVistos.add(c.id);
        return {
          id: c.id,
          name: c.name,
          phone: c.phone,
          ownerId: c.owner_id,
          ownerName: nomeDoProfile.get(c.owner_id) ?? "—",
          value: c.contact_type === "cliente" ? c.last_purchase_value : c.lead_interest_value,
          referenceDate: c.next_contact_date,
          tags: c.tags,
          note: latestNoteByContact.get(c.id) ?? null,
        };
      });
    cardsPorColuna.set(col.key, [...(cardsPorColuna.get(col.key) ?? []), ...lista]);
  }

  const columns = CRM_BOARD_COLUMNS.map((col) => ({
    tag: col.key,
    key: col.key,
    label: col.label,
    color: col.color,
    cards: (cardsPorColuna.get(col.key) ?? []).map((c) => {
      const pais = paisDoTelefone(c.phone);
      return { ...c, pais: pais.nome, bandeira: pais.bandeira, europa: !!pais.europa };
    }),
  }));

  // Stats do topo (tipo x país) — contagem real no banco, sem o limite de
  // renderização de cada coluna, pra bater com o total de verdade.
  const statsNovo = { clienteBrasil: 0, clienteFora: 0, leadBrasil: 0, leadFora: 0 };
  if (codigosMigrados.length > 0) {
    const contarNovo = async (grupos: string[], pais: "Brasil" | "fora") => {
      const { count, error } = await admin
        .from("crm_classificacao")
        .select("*", { count: "exact", head: true })
        .in("codigo_vendedora", codigosMigrados)
        .in("grupo_historico", grupos)
        .eq("pais", pais);
      if (error) throw error;
      return count ?? 0;
    };
    const [cb, cf, lb, lf] = await Promise.all([
      contarNovo(["cliente engajado", "cliente parado"], "Brasil"),
      contarNovo(["cliente engajado", "cliente parado"], "fora"),
      contarNovo(["lead engajado", "lead não engajado"], "Brasil"),
      contarNovo(["lead engajado", "lead não engajado"], "fora"),
    ]);
    statsNovo.clienteBrasil = cb;
    statsNovo.clienteFora = cf;
    statsNovo.leadBrasil = lb;
    statsNovo.leadFora = lf;
  }

  const statsAntigo = { clienteBrasil: 0, clienteFora: 0, leadBrasil: 0, leadFora: 0 };
  for (const c of contactsAntigos) {
    if (!idsAntigosVistos.has(c.id)) continue;
    const fora = paisDoTelefone(c.phone).nome !== "Brasil";
    const chave = c.contact_type === "cliente" ? (fora ? "clienteFora" : "clienteBrasil") : fora ? "leadFora" : "leadBrasil";
    statsAntigo[chave]++;
  }

  const stats = {
    clienteBrasil: statsNovo.clienteBrasil + statsAntigo.clienteBrasil,
    clienteFora: statsNovo.clienteFora + statsAntigo.clienteFora,
    leadBrasil: statsNovo.leadBrasil + statsAntigo.leadBrasil,
    leadFora: statsNovo.leadFora + statsAntigo.leadFora,
  };

  return { columns, stats };
}

export async function listEmployees() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .in("role", ["employee", "manager", "financeiro"])
    .order("role", { ascending: true })
    .order("full_name", { ascending: true });
  if (error) throw error;

  // email mora no auth.users, nao em profiles — busca junto pra exibir/editar
  const admin = createAdminClient();
  const { data: authUsers, error: authError } = await admin.auth.admin.listUsers();
  if (authError) throw authError;
  const emailById = new Map(authUsers.users.map((u) => [u.id, u.email ?? ""]));

  return data.map((profile) => ({ ...profile, email: emailById.get(profile.id) ?? "" }));
}

// Comprimento minimo sozinho deixa passar senha fraca tipo "12345678". Exige
// pelo menos 1 maiuscula + 1 minuscula + 1 numero — o gerador automatico do
// formulario (Math.random -> crypto.getRandomValues) ja produz isso.
const PasswordSchema = z
  .string()
  .min(8, "A senha precisa ter ao menos 8 caracteres.")
  .regex(/[a-z]/, "A senha precisa ter ao menos uma letra minúscula.")
  .regex(/[A-Z]/, "A senha precisa ter ao menos uma letra maiúscula.")
  .regex(/[0-9]/, "A senha precisa ter ao menos um número.");

export const CreateEmployeeSchema = z.object({
  fullName: z.string().trim().min(2, "Informe o nome."),
  email: z.email("Email invalido."),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, "Use o formato internacional, ex: +5511999999999"),
  password: PasswordSchema,
  role: z.enum(["employee", "manager", "financeiro"]),
});

export async function createEmployee(input: z.infer<typeof CreateEmployeeSchema>) {
  const currentProfile = await requireAdmin();

  // so o CEO (admin de verdade) pode criar contas com papel elevado
  if (input.role !== "employee" && currentProfile.role !== "admin") {
    throw new Error("Somente o CEO pode criar contas de gerente ou financeiro.");
  }

  const admin = createAdminClient();

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
  });

  if (createError || !created.user) {
    throw createError ?? new Error("Falha ao criar usuario.");
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    full_name: input.fullName,
    whatsapp_number: input.whatsappNumber,
    role: input.role,
  });

  if (profileError) {
    // evita usuario orfao no Auth sem profile correspondente
    await admin.auth.admin.deleteUser(created.user.id);
    throw profileError;
  }
}

export async function getEmployeeDeletionImpact(employeeId: string) {
  await requireAdmin();
  const supabase = await createClient();

  const [contactsResult, financialResult] = await Promise.all([
    supabase.from("contacts").select("id", { count: "exact", head: true }).eq("owner_id", employeeId),
    supabase.from("financial_entries").select("id", { count: "exact", head: true }).eq("employee_id", employeeId),
  ]);

  if (contactsResult.error) throw contactsResult.error;
  if (financialResult.error) throw financialResult.error;

  return {
    contactsCount: contactsResult.count ?? 0,
    financialEntriesCount: financialResult.count ?? 0,
  };
}

export const UpdateEmployeeSchema = z.object({
  employeeId: z.uuid(),
  fullName: z.string().trim().min(2, "Informe o nome."),
  email: z.email("Email inválido."),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, "Use o formato internacional, ex: +5511999999999"),
  role: z.enum(["employee", "manager", "financeiro"]),
  password: PasswordSchema.optional().or(z.literal("").transform(() => undefined)),
  monthlyGoal: z.coerce
    .number()
    .min(0, "Meta não pode ser negativa.")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export async function updateEmployee(input: z.infer<typeof UpdateEmployeeSchema>) {
  const currentProfile = await requireAdmin();

  // so o CEO promove alguem a gerente ou financeiro — mesma regra da criacao
  if (input.role !== "employee" && currentProfile.role !== "admin") {
    throw new Error("Somente o CEO pode definir papel de gerente ou financeiro.");
  }

  const admin = createAdminClient();

  const authUpdate: { email: string; email_confirm: true; password?: string } = {
    email: input.email,
    email_confirm: true,
  };
  if (input.password) authUpdate.password = input.password;

  const { error: authError } = await admin.auth.admin.updateUserById(input.employeeId, authUpdate);
  if (authError) throw authError;

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      full_name: input.fullName,
      whatsapp_number: input.whatsappNumber,
      role: input.role,
      monthly_goal: input.monthlyGoal ?? null,
    })
    .eq("id", input.employeeId);

  if (profileError) throw profileError;
}

export async function deleteEmployee(employeeId: string) {
  const currentProfile = await requireAdmin();
  const admin = createAdminClient();

  if (employeeId === currentProfile.id) {
    throw new Error("Você não pode excluir a própria conta.");
  }

  const { data: target, error: targetError } = await admin
    .from("profiles")
    .select("id, role")
    .eq("id", employeeId)
    .maybeSingle();
  if (targetError) throw targetError;
  if (!target) throw new Error("Conta não encontrada.");

  // so o CEO exclui contas de gerente ou financeiro — mesma regra da criacao
  if (target.role !== "employee" && currentProfile.role !== "admin") {
    throw new Error("Somente o CEO pode excluir contas de gerente ou financeiro.");
  }

  // apaga o usuario no Auth; profiles/contacts em cascata (FK on delete cascade)
  const { error } = await admin.auth.admin.deleteUser(employeeId);
  if (error) throw error;
}

export async function updateTemplate(stage: number, body: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("message_templates").update({ body }).eq("stage", stage);
  if (error) throw error;
}

// Historico de faturamento da empresa toda (nao por funcionaria), importado
// dos relatorios VENDAS_EMPRESA — alimenta o grafico grande da Visao geral.
//
// A partir do mes em que o lancamento semanal por funcionaria passou a
// existir (financial_entries), os dois numeros sao a mesma venda contada
// duas vezes: uma importada aqui a mao, outra somada dos lancamentos
// confirmados. Pra nao manter dois lugares de digitar o mesmo valor, meses
// com lancamento confirmado usam a soma do financial_entries (mais fiel,
// calculada na hora); meses antigos, sem lancamento nenhum, continuam vindo
// do historico importado — senao o grafico perderia tudo antes de 2026.
//
// Agosto/2026 foi o mes de transicao: so 5 lancamentos semanais entraram
// nesse sistema antes de virar habito, entao a soma fica bem menor que o
// mes inteiro. O valor certo desse mes e o importado (conferido com o
// relatorio oficial), por isso ele fica de fora da substituicao abaixo.
const MESES_SO_HISTORICO = new Set(["2026-08"]);

export async function listFaturamentoMensalEmpresa() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: historico, error: historicoError }, { data: entries, error: entriesError }] = await Promise.all([
    supabase.from("faturamento_mensal_empresa").select("*").order("mes", { ascending: true }),
    supabase.from("financial_entries").select("week_start_date, faturamento").eq("status", "confirmado"),
  ]);
  if (historicoError) throw historicoError;
  if (entriesError) throw entriesError;

  const faturamentoPorMes = new Map<string, number>();
  for (const e of entries) {
    const mesChave = e.week_start_date.slice(0, 7);
    if (MESES_SO_HISTORICO.has(mesChave)) continue;
    faturamentoPorMes.set(mesChave, (faturamentoPorMes.get(mesChave) ?? 0) + e.faturamento);
  }

  const porMes = new Map<string, { mes: string; faturamento: number; lucro: number | null }>();
  for (const linha of historico) porMes.set(linha.mes, { mes: linha.mes, faturamento: linha.faturamento, lucro: linha.lucro });
  for (const [mesChave, faturamento] of faturamentoPorMes) {
    porMes.set(mesChave, { mes: mesChave, faturamento, lucro: null });
  }

  return [...porMes.values()].sort((a, b) => a.mes.localeCompare(b.mes));
}

// Contatos organizados pelo histórico de 6 meses, por vendedora, importados
// via documento tipo W1-para-o-CRM.md. Classificação é uma foto da
// data_referencia de cada vendedora (cada uma pode ter sido feita em dia
// diferente). Hoje só W1 (com agenda do e-mail, alta confiança) e W11 (sem
// agenda, só pelo nome salvo no WhatsApp, confiança menor) têm esses dados.
export async function listVendedorasComCrmOrganizado() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("crm_classificacao").select("codigo_vendedora");
  if (error) throw error;

  const codigos = Array.from(new Set(data.map((r) => r.codigo_vendedora))).sort((a, b) => {
    const na = Number(a.match(/^W(\d+)/i)?.[1] ?? 999);
    const nb = Number(b.match(/^W(\d+)/i)?.[1] ?? 999);
    return na - nb;
  });
  if (codigos.length === 0) return [];

  const { data: funcionarios, error: funcError } = await supabase
    .from("wa_funcionarios")
    .select("codigo, nome")
    .in("codigo", codigos);
  if (funcError) throw funcError;
  const nomeByCodigo = new Map(funcionarios.map((f) => [f.codigo, f.nome]));

  return codigos.map((codigo) => ({ codigo, nome: nomeByCodigo.get(codigo) ?? codigo }));
}

// Quadro do disparo de campanha no Telegram (cards enviados, abertos, chamados e o que falta).
export async function resumoDisparoCampanha(codigoVendedora: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("portal_disparo_campanha", { p_codigo: codigoVendedora });
  if (error) throw error;
  return data;
}

export async function resumoCrmVendedora(codigoVendedora: string) {
  await requireAdmin();
  const supabase = await createClient();

  const contagem = async (grupo?: CrmHistoricoGrupo, pais?: "Brasil" | "fora") => {
    let query = supabase
      .from("crm_classificacao")
      .select("*", { count: "exact", head: true })
      .eq("codigo_vendedora", codigoVendedora);
    if (grupo) query = query.eq("grupo_historico", grupo);
    if (pais) query = query.eq("pais", pais);
    const { count, error } = await query;
    if (error) throw error;
    return count ?? 0;
  };

  const [total, brasil, fora, porGrupo, referencia] = await Promise.all([
    contagem(),
    contagem(undefined, "Brasil"),
    contagem(undefined, "fora"),
    Promise.all(
      CRM_HISTORICO_GRUPOS.map(async (grupo) => ({
        grupo,
        brasil: await contagem(grupo, "Brasil"),
        fora: await contagem(grupo, "fora"),
      })),
    ),
    supabase.from("crm_classificacao").select("data_referencia").eq("codigo_vendedora", codigoVendedora).limit(1).maybeSingle(),
  ]);

  return { total, brasil, fora, porGrupo, dataReferencia: referencia.data?.data_referencia ?? null };
}

export async function listaCrmVendedora(
  codigoVendedora: string,
  filtro: { grupo?: CrmHistoricoGrupo; busca?: string; pagina?: number } = {},
) {
  await requireAdmin();
  const supabase = await createClient();
  const pagina = filtro.pagina ?? 0;
  const porPagina = 50;

  let query = supabase
    .from("crm_classificacao")
    .select("*", { count: "exact" })
    .eq("codigo_vendedora", codigoVendedora)
    .order("nome_novo", { ascending: true })
    .range(pagina * porPagina, pagina * porPagina + porPagina - 1);

  if (filtro.grupo) query = query.eq("grupo_historico", filtro.grupo);
  if (filtro.busca) query = query.or(`nome_novo.ilike.%${filtro.busca}%,telefone.ilike.%${filtro.busca}%`);

  const { data, error, count } = await query;
  if (error) throw error;
  return { contatos: data, total: count ?? 0, pagina, porPagina };
}

export async function exportContactsForEmployee(employeeId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contacts")
    .select("name, instagram_handle, phone, last_purchase_value")
    .eq("owner_id", employeeId)
    .order("name", { ascending: true });
  if (error) throw error;
  return data;
}
