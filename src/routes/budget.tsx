import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertTriangle, Plus, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/finance/PageHeader";
import { Panel } from "@/components/finance/Panel";
import { StatCard } from "@/components/finance/StatCard";
import { EmptyState } from "@/components/finance/EmptyState";
import { useFinance } from "@/lib/finance/store";
import { EXPENSE_CATEGORIES } from "@/lib/finance/categories";
import { currentMonthKey, formatMoney, monthLabel } from "@/lib/finance/format";
import { budgetUsage } from "@/lib/finance/selectors";
import { OVERALL_BUDGET } from "@/lib/finance/types";
import { lastMonths } from "@/lib/finance/selectors";

export const Route = createFileRoute("/budget")({
  head: () => ({
    meta: [
      { title: "Budget — FinTrack Expense Tracker" },
      {
        name: "description",
        content: "Set monthly and per-category budgets and get warned before you overspend.",
      },
      { property: "og:title", content: "Budget — FinTrack Expense Tracker" },
      { property: "og:description", content: "Monthly and category budgets with live progress." },
    ],
  }),
  component: BudgetPage,
});

function BudgetPage() {
  const { transactions, budgets, settings, upsertBudget, deleteBudget } = useFinance();
  const [month, setMonth] = useState(currentMonthKey());
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(OVERALL_BUDGET);
  const [amount, setAmount] = useState("");

  const usage = budgetUsage(transactions, budgets, month);
  const overall = usage.find((u) => u.budget.category === OVERALL_BUDGET);
  const totalBudget = usage
    .filter((u) => u.budget.category !== OVERALL_BUDGET)
    .reduce((s, u) => s + u.budget.amount, 0);
  const totalSpent = overall?.spent ?? 0;
  const overCount = usage.filter((u) => u.status === "over").length;
  const months = lastMonths(6).reverse();

  function save() {
    const value = Number(amount);
    if (!value || value <= 0) {
      toast.error("Enter a budget amount greater than zero.");
      return;
    }
    const existing = budgets.find((b) => b.month === month && b.category === category);
    upsertBudget({ ...(existing ? { id: existing.id } : {}), category, amount: value, month });
    toast.success(existing ? "Budget updated" : "Budget created");
    setOpen(false);
    setAmount("");
    setCategory(OVERALL_BUDGET);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budget"
        subtitle="Plan the month, then watch it in real time."
        actions={
          <>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-[150px] rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {monthLabel(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="rounded-xl" onClick={() => setOpen(true)}>
              <Plus className="size-4" /> Set budget
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Monthly budget"
          value={overall?.budget.amount ?? 0}
          icon={Wallet}
          currency={settings.currency}
          featured
          hint={monthLabel(month)}
        />
        <StatCard
          label="Spent"
          value={totalSpent}
          icon={Wallet}
          currency={settings.currency}
          tone="rose"
          hint={overall ? `${Math.round(overall.pct)}% of budget` : "No overall budget"}
          delay={0.05}
        />
        <StatCard
          label="Category budgets"
          value={totalBudget}
          icon={AlertTriangle}
          currency={settings.currency}
          tone={overCount ? "rose" : "brand"}
          hint={overCount ? `${overCount} over limit` : "All on track"}
          delay={0.1}
        />
      </div>

      <Panel title="Budget usage" subtitle={monthLabel(month)}>
        {usage.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No budgets for this month"
            description="Set an overall or category budget to start tracking."
            actionLabel="Set budget"
            onAction={() => setOpen(true)}
          />
        ) : (
          <ul className="space-y-5">
            {usage.map((u, i) => (
              <motion.li
                key={u.budget.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.35 }}
                className="rounded-2xl border border-border p-4"
              >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{u.meta.label}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatMoney(u.spent, settings.currency)} of{" "}
                      {formatMoney(u.budget.amount, settings.currency)} ·{" "}
                      {u.remaining >= 0
                        ? `${formatMoney(u.remaining, settings.currency)} left`
                        : `${formatMoney(Math.abs(u.remaining), settings.currency)} over`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={
                        u.status === "over"
                          ? "rounded-full bg-destructive/12 px-2.5 py-1 text-xs font-medium text-destructive"
                          : u.status === "warning"
                            ? "rounded-full bg-warning/15 px-2.5 py-1 text-xs font-medium text-warning"
                            : "rounded-full bg-success/12 px-2.5 py-1 text-xs font-medium text-success"
                      }
                    >
                      {Math.round(u.pct)}%
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        deleteBudget(u.budget.id);
                        toast.success("Budget removed");
                      }}
                      aria-label={`Delete ${u.meta.label} budget`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, u.pct)}%` }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{
                      background:
                        u.status === "over"
                          ? "var(--destructive)"
                          : u.status === "warning"
                            ? "var(--warning)"
                            : "var(--gradient-brand)",
                    }}
                  />
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Set budget</DialogTitle>
            <DialogDescription>
              Choose a scope and limit for {monthLabel(month)}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Scope</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={OVERALL_BUDGET}>Overall monthly</SelectItem>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <SelectItem key={c.key} value={c.key}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget-amount">Amount</Label>
              <Input
                id="budget-amount"
                type="number"
                min="0"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button className="rounded-xl" onClick={save}>
              Save budget
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
