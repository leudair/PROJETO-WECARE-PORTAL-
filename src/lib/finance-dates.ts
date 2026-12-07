// Datas do financeiro: semana = segunda a sabado (a empresa nao trabalha
// domingo), mesmo padrao ja usado no lancamento semanal por funcionaria.
// Sem "server-only": usado tanto em Server Components quanto em formularios
// client-side.

function toDateInputValue(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

export function mondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0 = domingo
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  return d;
}

export function weekRange(reference: Date): { start: string; end: string } {
  const monday = mondayOfWeek(reference);
  const saturday = new Date(monday);
  saturday.setDate(monday.getDate() + 5);
  return { start: toDateInputValue(monday), end: toDateInputValue(saturday) };
}

export function previousWeekRange(reference = new Date()): { start: string; end: string } {
  const lastMonday = new Date(mondayOfWeek(reference));
  lastMonday.setDate(lastMonday.getDate() - 7);
  return weekRange(lastMonday);
}

export function monthRange(reference: Date): { start: string; end: string } {
  const start = new Date(reference.getFullYear(), reference.getMonth(), 1);
  const end = new Date(reference.getFullYear(), reference.getMonth() + 1, 0);
  return { start: toDateInputValue(start), end: toDateInputValue(end) };
}

export function shiftWeeks(dateStr: string, weeks: number): string {
  const d = parseDateOnly(dateStr);
  d.setDate(d.getDate() + weeks * 7);
  return toDateInputValue(d);
}

export function shiftMonths(dateStr: string, months: number): string {
  const d = parseDateOnly(dateStr);
  d.setMonth(d.getMonth() + months);
  return toDateInputValue(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function formatDateRangeBR(start: string, end: string): string {
  const fmt = (s: string) => parseDateOnly(s).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  return `${fmt(start)} a ${fmt(end)}`;
}

export const MONTH_NAMES_FULL = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function formatMonthLabel(dateStr: string): string {
  const d = parseDateOnly(dateStr);
  return `${MONTH_NAMES_FULL[d.getMonth()]} de ${d.getFullYear()}`;
}
