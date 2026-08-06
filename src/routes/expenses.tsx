import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, Plus, Receipt, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/finance/PageHeader";
import { StatCard } from "@/components/finance/StatCard";
import { Panel } from "@/components/finance/Panel";
import { TransactionTable } from "@/components/finance/TransactionTable";
import { useShell } from "@/components/layout/AppShell";
import { useFinance } from "@/lib/finance/store";
import { currentMonthKey, formatMoney, monthLabel } from "@/lib/finance/format";
import { categoryBreakdown, inMonth, totals } from "@/lib/finance/selectors";
import { EXPENSE_CATEGORIES } from "@/lib/finance/categories";

export const Route = createFileRoute("/expenses")({
  head: () => ({
    meta: [
      { title: "Expenses — FinTrack Expense Tracker" },
      {
        name: "description",
        content: "Log expenses across ten categories and see exactly where your money goes.",
      },
      { property: "og:title", content: "Expenses — FinTrack Expense Tracker" },
      { property: "og:description", content: "Categorised expense tracking with instant search." },
    ],
  }),
  component: ExpensesPage,
});

function ExpensesPage() {
  const { transactions, settings } = useFinance();
  const { openTx } = useShell();
  const month = currentMonthKey();
  const all = totals(transactions);
  const monthly = totals(inMonth(transactions, month));
  const breakdown = categoryBreakdown(inMonth(transactions, month));
  const top = breakdown[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        subtitle="Track spending by category, method and date."
        actions={
          <Button className="rounded-xl" onClick={() => openTx("expense", null, true)}>
            <Plus className="size-4" /> Add expense
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total expense"
          value={all.expense}
          icon={ArrowDownRight}
          currency={settings.currency}
          featured
        />
        <StatCard
          label="This month"
          value={monthly.expense}
          icon={TrendingDown}
          currency={settings.currency}
          tone="rose"
          hint={monthLabel(month)}
          delay={0.05}
        />
        <StatCard
          label="Top category"
          value={top?.value ?? 0}
          icon={Receipt}
          currency={settings.currency}
          tone="brand"
          hint={top?.name ?? "No spending yet"}
          delay={0.1}
        />
      </div>

      <Panel title="Category snapshot" subtitle={monthLabel(month)} delay={0.1}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {EXPENSE_CATEGORIES.map((c) => {
            const value = breakdown.find((b) => b.key === c.key)?.value ?? 0;
            return (
              <button
                key={c.key}
                onClick={() => openTx("expense", null, true)}
                className="lift rounded-2xl border border-border bg-card p-3 text-left"
              >
                <span
                  className="grid size-9 place-items-center rounded-xl"
                  style={{ background: `color-mix(in oklab, ${c.color} 15%, transparent)` }}
                >
                  <c.icon className="size-4" style={{ color: c.color }} />
                </span>
                <p className="mt-2 truncate text-xs text-muted-foreground">{c.label}</p>
                <p className="truncate text-sm font-semibold tabular-nums">
                  {formatMoney(value, settings.currency, true)}
                </p>
              </button>
            );
          })}
        </div>
      </Panel>

      <TransactionTable only="expense" title="Expense history" />
    </div>
  );
}
