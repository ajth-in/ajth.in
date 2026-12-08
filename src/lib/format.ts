export function compactNumber(value: number): string {
  if (!Number.isFinite(value)) return "";
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function truncate(str: string | undefined, len: number): string {
  if (!str) return "";
  return str.length > len ? str.slice(0, len) + "..." : str;
}

export function shuffle<T>(items: T[], limit: number): T[] {
  return [...items].sort(() => Math.random() - 0.5).slice(0, limit);
}

export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
