import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  PiggyBank,
  Plus,
  Target,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/finance/PageHeader";
import { Panel } from "@/components/finance/Panel";
import { StatCard } from "@/components/finance/StatCard";
import { EmptyState } from "@/components/finance/EmptyState";
import { useShell } from "@/components/layout/AppShell";
import { useFinance } from "@/lib/finance/store";
import { getCategory } from "@/lib/finance/categories";
import { currentMonthKey, formatDate, formatMoney, monthLabel } from "@/lib/finance/format";
import {
  budgetUsage,
  categoryBreakdown,
  inMonth,
  monthlySeries,
  totals,
} from "@/lib/finance/selectors";
import { OVERALL_BUDGET } from "@/lib/finance/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — FinTrack Expense Tracker" },
      {
        name: "description",
        content:
          "See income, expenses, balance, budgets and savings goals at a glance in one premium dashboard.",
      },
      { property: "og:title", content: "Dashboard — FinTrack Expense Tracker" },
      {
        property: "og:description",
        content: "Income, expenses, balance, budgets and goals at a glance.",
      },
    ],
  }),
  component: Dashboard,
});

export function ChartTooltip({ currency }: { currency: string }) {
  return null as never;
}

function Dashboard() {
  const { transactions, budgets, goals, settings } = useFinance();
  const { openTx } = useShell();
  const currency = settings.currency;

  const all = totals(transactions);
  const month = currentMonthKey();
  const monthTotals = totals(inMonth(transactions, month));
  const usage = budgetUsage(transactions, budgets, month);
  const overall = usage.find((u) => u.budget.category === OVERALL_BUDGET);
  const breakdown = categoryBreakdown(inMonth(transactions, month));
  const series = monthlySeries(transactions, 6);
  const recent = transactions.slice(0, 6);

  const tooltipStyle = {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 14,
    color: "var(--popover-foreground)",
    fontSize: 12,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${settings.name.split(" ")[0]}`}
        subtitle={`Here's your money overview for ${monthLabel(month)}.`}
        actions={
          <>
            <Button variant="outline" className="rounded-xl" onClick={() => openTx("income", null)}>
              <ArrowUpRight className="size-4" /> Income
            </Button>
            <Button className="rounded-xl" onClick={() => openTx("expense", null)}>
              <Plus className="size-4" /> Expense
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Current balance"
          value={all.balance}
          icon={Wallet}
          currency={currency}
          featured
          hint="All time"
          delay={0}
        />
        <StatCard
          label="Total income"
          value={all.income}
          icon={ArrowUpRight}
          currency={currency}
          tone="emerald"
          delay={0.05}
        />
        <StatCard
          label="Total expense"
          value={all.expense}
          icon={ArrowDownRight}
          currency={currency}
          tone="rose"
          delay={0.1}
        />
        <StatCard
          label="Monthly income"
          value={monthTotals.income}
          icon={CalendarRange}
          currency={currency}
          tone="emerald"
          hint={monthLabel(month)}
          delay={0.15}
        />
        <StatCard
          label="Monthly expense"
          value={monthTotals.expense}
          icon={CalendarRange}
          currency={currency}
          tone="rose"
          hint={monthLabel(month)}
          delay={0.2}
        />
        <StatCard
          label="Remaining budget"
          value={overall ? Math.max(0, overall.remaining) : 0}
          icon={PiggyBank}
          currency={currency}
          tone="brand"
          hint={overall ? `of ${formatMoney(overall.budget.amount, currency)}` : "No budget set"}
          delay={0.25}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Spending overview"
          subtitle="Income vs expense, last 6 months"
          className="lg:col-span-2"
          delay={0.1}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} barGap={6}>
                <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  tickFormatter={(v: number) => formatMoney(v, currency, true)}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={64}
                  stroke="var(--muted-foreground)"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number) => formatMoney(v, currency)}
                  cursor={{ fill: "color-mix(in oklab, var(--primary) 8%, transparent)" }}
                />
                <Bar dataKey="income" radius={[8, 8, 0, 0]} fill="var(--chart-2)" name="Income" />
                <Bar dataKey="expense" radius={[8, 8, 0, 0]} fill="var(--chart-1)" name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Category distribution" subtitle={monthLabel(month)} delay={0.15}>
          {breakdown.length === 0 ? (
            <EmptyState title="No expenses yet" description="Add an expense to see the split." />
          ) : (
            <>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {breakdown.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(v: number) => formatMoney(v, currency)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-3 space-y-2">
                {breakdown.slice(0, 4).map((c) => (
                  <li key={c.key} className="flex items-center gap-2 text-sm">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: c.color }}
                      aria-hidden
                    />
                    <span className="truncate">{c.name}</span>
                    <span className="ml-auto tabular-nums text-muted-foreground">
                      {formatMoney(c.value, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Monthly spending trend" subtitle="Expenses over time" delay={0.1}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  tickFormatter={(v: number) => formatMoney(v, currency, true)}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={64}
                  stroke="var(--muted-foreground)"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number) => formatMoney(v, currency)}
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="var(--chart-1)"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Balance trend" subtitle="Cumulative net balance" delay={0.15}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  tickFormatter={(v: number) => formatMoney(v, currency, true)}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={64}
                  stroke="var(--muted-foreground)"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number) => formatMoney(v, currency)}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="var(--chart-2)"
                  strokeWidth={3}
                  fill="url(#balanceFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Recent transactions"
          subtitle="Latest activity"
          className="lg:col-span-2"
          delay={0.1}
          bodyClassName="p-0"
          action={
            <Link
              to="/transactions"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          }
        >
          {recent.length === 0 ? (
            <EmptyState
              title="Nothing here yet"
              description="Your latest income and expenses will appear here."
              actionLabel="Add transaction"
              onAction={() => openTx("expense", null)}
            />
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((t, i) => {
                const meta = getCategory(t.category, t.type);
                return (
                  <motion.li
                    key={t.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.3 }}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/50"
                  >
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-2xl"
                      style={{ background: `color-mix(in oklab, ${meta.color} 15%, transparent)` }}
                    >
                      <meta.icon className="size-4.5" style={{ color: meta.color }} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t.description}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatDate(t.date)} · {meta.label} · {t.paymentMethod}
                      </p>
                    </div>
                    <span
                      className={
                        t.type === "income"
                          ? "shrink-0 text-sm font-semibold tabular-nums text-success"
                          : "shrink-0 text-sm font-semibold tabular-nums"
                      }
                    >
                      {t.type === "income" ? "+" : "−"}
                      {formatMoney(t.amount, currency)}
                    </span>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </Panel>

        <div className="space-y-4">
          <Panel title="Budget progress" subtitle={monthLabel(month)} delay={0.15}>
            {usage.length === 0 ? (
              <EmptyState title="No budgets" description="Set a monthly budget to track usage." />
            ) : (
              <ul className="space-y-4">
                {usage.slice(0, 4).map((u) => (
                  <li key={u.budget.id}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate">{u.meta.label}</span>
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {formatMoney(u.spent, currency, true)} /{" "}
                        {formatMoney(u.budget.amount, currency, true)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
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
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Savings goals" subtitle="Progress" delay={0.2}>
            {goals.length === 0 ? (
              <EmptyState icon={Target} title="No goals yet" description="Create your first goal." />
            ) : (
              <ul className="space-y-4">
                {goals.slice(0, 3).map((g) => {
                  const pct = Math.min(100, (g.saved / g.target) * 100);
                  return (
                    <li key={g.id} className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{g.name}</p>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full gradient-emerald"
                          />
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold tabular-nums">
                        {Math.round(pct)}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
