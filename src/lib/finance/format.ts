export const CURRENCIES: Record<string, { symbol: string; locale: string; label: string }> = {
  INR: { symbol: "₹", locale: "en-IN", label: "Indian Rupee (₹)" },
  USD: { symbol: "$", locale: "en-US", label: "US Dollar ($)" },
  EUR: { symbol: "€", locale: "de-DE", label: "Euro (€)" },
  GBP: { symbol: "£", locale: "en-GB", label: "British Pound (£)" },
  JPY: { symbol: "¥", locale: "ja-JP", label: "Japanese Yen (¥)" },
  AUD: { symbol: "A$", locale: "en-AU", label: "Australian Dollar (A$)" },
};

export function formatMoney(value: number, currency = "INR", compact = false) {
  const meta = CURRENCIES[currency] ?? CURRENCIES['USD']!;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency,
      maximumFractionDigits: compact ? 1 : 2,
      minimumFractionDigits: compact ? 0 : 2,
      notation: compact ? "compact" : "standard",
    }).format(value);
  } catch {
    return `${meta.symbol}${value.toFixed(2)}`;
  }
}

export function currencySymbol(currency = "INR") {
  return (CURRENCIES[currency] ?? CURRENCIES['USD']!).symbol;
}

export function formatDate(iso: string) {
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

export function monthKey(iso: string) {
  return iso.slice(0, 7);
}

export function currentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

export function monthLabel(key: string) {
  const [y, m] = key.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
