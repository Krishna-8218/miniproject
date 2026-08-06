import { EXPENSE_CATEGORIES, getCategory } from "./categories";
import { currentMonthKey, monthKey, monthLabel } from "./format";
import type { Budget, Transaction } from "./types";
import { OVERALL_BUDGET } from "./types";

export function totals(transactions: Transaction[]) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

export function inMonth(transactions: Transaction[], month = currentMonthKey()) {
  return transactions.filter((t) => monthKey(t.date) === month);
}

export function categoryBreakdown(transactions: Transaction[]) {
  const map = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== "expense") continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return EXPENSE_CATEGORIES.filter((c) => map.has(c.key))
    .map((c) => ({ key: c.key, name: c.label, value: map.get(c.key) ?? 0, color: c.color }))
    .sort((a, b) => b.value - a.value);
}

export function lastMonths(count: number) {
  const out: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

export function monthlySeries(transactions: Transaction[], count = 6) {
  const months = lastMonths(count);
  let running = 0;
  return months.map((m) => {
    const { income, expense } = totals(inMonth(transactions, m));
    running += income - expense;
    return { month: m, label: monthLabel(m), income, expense, balance: running };
  });
}

export function budgetUsage(transactions: Transaction[], budgets: Budget[], month: string) {
  const monthTx = inMonth(transactions, month);
  return budgets
    .filter((b) => b.month === month)
    .map((b) => {
      const spent =
        b.category === OVERALL_BUDGET
          ? monthTx.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0)
          : monthTx
              .filter((t) => t.type === "expense" && t.category === b.category)
              .reduce((s, t) => s + t.amount, 0);
      const pct = b.amount > 0 ? (spent / b.amount) * 100 : 0;
      return {
        budget: b,
        meta:
          b.category === OVERALL_BUDGET
            ? { key: OVERALL_BUDGET, label: "Overall monthly", color: "oklch(0.56 0.19 259)" }
            : getCategory(b.category),
        spent,
        remaining: b.amount - spent,
        pct,
        status: pct >= 100 ? "over" : pct >= 80 ? "warning" : "ok",
      } as const;
    })
    .sort((a, b) => (a.budget.category === OVERALL_BUDGET ? -1 : b.pct - a.pct));
}
