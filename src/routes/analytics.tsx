import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarRange, PieChart as PieIcon, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/finance/PageHeader";
import { Panel } from "@/components/finance/Panel";
import { StatCard } from "@/components/finance/StatCard";
import { EmptyState } from "@/components/finance/EmptyState";
import { Button } from "@/components/ui/button";
import { useFinance } from "@/lib/finance/store";
import { formatMoney, monthLabel } from "@/lib/finance/format";
import { categoryBreakdown, inMonth, lastMonths, monthlySeries, totals } from "@/lib/finance/selectors";
import { PAYMENT_METHODS } from "@/lib/finance/categories";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — FinTrack Expense Tracker" },
      {
        name: "description",
        content:
          "Visualise spending patterns with category, trend, payment-method and savings-rate charts.",
      },
      { property: "og:title", content: "Analytics — FinTrack Expense Tracker" },
      { property: "og:description", content: "Charts that explain where your money really goes." },
    ],
  }),
  component: AnalyticsPage,
});

const RANGES = [3, 6, 12] as const;

function AnalyticsPage() {
  const { transactions, settings } = useFinance();
  const currency = settings.currency;
  const [range, setRange] = useState<(typeof RANGES)[number]>(6);

  const series = monthlySeries(transactions, range);
  const months = lastMonths(range);
  const windowTx = useMemo(
    () => transactions.filter((t) => months.includes(t.date.slice(0, 7))),
    [transactions, months],
  );
  const windowTotals = totals(windowTx);
  const breakdown = categoryBreakdown(windowTx);
  const savingsRate =
    windowTotals.income > 0 ? (windowTotals.balance / windowTotals.income) * 100 : 0;
  const avgMonthlySpend = windowTotals.expense / range;

  const byMethod = PAYMENT_METHODS.map((m) => ({
    name: m,
    value: windowTx
      .filter((t) => t.type === "expense" && t.paymentMethod === m)
      .reduce((s, t) => s + t.amount, 0),
  })).filter((d) => d.value > 0);

  const radar = breakdown.slice(0, 6).map((b) => ({ name: b.name, value: b.value }));
  const current = monthLabel(months[months.length - 1]!);

  const tooltipStyle = {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 14,
    color: "var(--popover-foreground)",
    fontSize: 12,
  };

  const methodColors = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Deep insight into how your money moves."
        actions={
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
            {RANGES.map((r) => (
              <Button
                key={r}
                size="sm"
                variant={range === r ? "default" : "ghost"}
                className="rounded-lg px-3 text-xs"
                onClick={() => setRange(r)}
              >
                {r}M
              </Button>
            ))}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Income"
          value={windowTotals.income}
          icon={TrendingUp}
          currency={currency}
          tone="emerald"
          hint={`Last ${range} months`}
        />
        <StatCard
          label="Expense"
          value={windowTotals.expense}
          icon={TrendingDown}
          currency={currency}
          tone="rose"
          hint={`Last ${range} months`}
          delay={0.05}
        />
        <StatCard
          label="Avg monthly spend"
          value={avgMonthlySpend}
          icon={CalendarRange}
          currency={currency}
          tone="brand"
          delay={0.1}
        />
        <StatCard
          label="Net saved"
          value={windowTotals.balance}
          icon={Sparkles}
          currency={currency}
          featured
          hint={`${savingsRate.toFixed(1)}% savings rate`}
          delay={0.15}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Income vs expense"
          subtitle={`Last ${range} months`}
          className="lg:col-span-2"
        >
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="inc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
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
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="var(--chart-2)"
                  strokeWidth={3}
                  fill="url(#inc)"
                  name="Income"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="var(--chart-1)"
                  strokeWidth={3}
                  fill="url(#exp)"
                  name="Expense"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Where it goes" subtitle="Category share" delay={0.05}>
          {breakdown.length === 0 ? (
            <EmptyState icon={PieIcon} title="No data" description="Add expenses to see analytics." />
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={92}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {breakdown.map((e) => (
                      <Cell key={e.key} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: number) => formatMoney(v, currency)}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Top categories" subtitle={`Totals · ${current}`} className="lg:col-span-2">
          {breakdown.length === 0 ? (
            <EmptyState title="No expenses" description="Nothing to rank yet." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={breakdown} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={(v: number) => formatMoney(v, currency, true)}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="var(--muted-foreground)"
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="var(--muted-foreground)"
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: number) => formatMoney(v, currency)}
                    cursor={{ fill: "color-mix(in oklab, var(--primary) 8%, transparent)" }}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {breakdown.map((e) => (
                      <Cell key={e.key} fill={e.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Payment methods" subtitle="Expense split" delay={0.05}>
          {byMethod.length === 0 ? (
            <EmptyState title="No data" description="Add expenses to compare methods." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byMethod}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {byMethod.map((e, i) => (
                      <Cell key={e.name} fill={methodColors[i % methodColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: number) => formatMoney(v, currency)}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      {radar.length >= 3 && (
        <Panel title="Spending balance" subtitle="Category radar">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="75%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="name" fontSize={12} stroke="var(--muted-foreground)" />
                <Radar
                  dataKey="value"
                  stroke="var(--primary)"
                  fill="var(--primary)"
                  fillOpacity={0.3}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number) => formatMoney(v, currency)}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      )}
    </div>
  );
}
