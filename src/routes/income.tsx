import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Plus, TrendingUp, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/finance/PageHeader";
import { StatCard } from "@/components/finance/StatCard";
import { TransactionTable } from "@/components/finance/TransactionTable";
import { useShell } from "@/components/layout/AppShell";
import { useFinance } from "@/lib/finance/store";
import { currentMonthKey, monthLabel } from "@/lib/finance/format";
import { inMonth, totals } from "@/lib/finance/selectors";

export const Route = createFileRoute("/income")({
  head: () => ({
    meta: [
      { title: "Income — FinTrack Expense Tracker" },
      {
        name: "description",
        content: "Add, edit and review every income entry with sources and payment methods.",
      },
      { property: "og:title", content: "Income — FinTrack Expense Tracker" },
      { property: "og:description", content: "Track salary, freelance and investment income." },
    ],
  }),
  component: IncomePage,
});

function IncomePage() {
  const { transactions, settings } = useFinance();
  const { openTx } = useShell();
  const month = currentMonthKey();
  const all = totals(transactions);
  const monthly = totals(inMonth(transactions, month));
  const incomeCount = transactions.filter((t) => t.type === "income").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Income"
        subtitle="Every rupee coming in, organised by source."
        actions={
          <Button className="rounded-xl" onClick={() => openTx("income", null, true)}>
            <Plus className="size-4" /> Add income
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total income"
          value={all.income}
          icon={ArrowUpRight}
          currency={settings.currency}
          featured
        />
        <StatCard
          label="This month"
          value={monthly.income}
          icon={TrendingUp}
          currency={settings.currency}
          tone="emerald"
          hint={monthLabel(month)}
          delay={0.05}
        />
        <StatCard
          label="Average per entry"
          value={incomeCount ? all.income / incomeCount : 0}
          icon={Wallet}
          tone="brand"
          currency={settings.currency}
          hint={`${incomeCount} entries`}
          delay={0.1}
        />
      </div>

      <TransactionTable only="income" title="Income history" />
    </div>
  );
}
