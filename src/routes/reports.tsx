import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { getCategory } from "@/lib/finance/categories";
import { currentMonthKey, formatDate, formatMoney, monthLabel } from "@/lib/finance/format";
import { categoryBreakdown, inMonth, lastMonths, totals } from "@/lib/finance/selectors";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports — FinTrack Expense Tracker" },
      {
        name: "description",
        content: "Export monthly statements to CSV or print a clean PDF summary of your finances.",
      },
      { property: "og:title", content: "Reports — FinTrack Expense Tracker" },
      { property: "og:description", content: "CSV and PDF exports of your monthly statement." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { transactions, settings } = useFinance();
  const [month, setMonth] = useState<string>(currentMonthKey());
  const months = ["all", ...lastMonths(12).reverse()];

  const rows = useMemo(
    () => (month === "all" ? transactions : inMonth(transactions, month)),
    [transactions, month],
  );
  const sum = totals(rows);
  const breakdown = categoryBreakdown(rows);
  const scopeLabel = month === "all" ? "All time" : monthLabel(month);

  function downloadCSV() {
    if (rows.length === 0) {
      toast.error("Nothing to export for this period.");
      return;
    }
    const header = ["Date", "Type", "Category", "Description", "Payment Method", "Amount"];
    const body = rows.map((t) => [
      t.date,
      t.type,
      getCategory(t.category, t.type).label,
      t.description.replace(/"/g, '""'),
      t.paymentMethod,
      String(t.amount),
    ]);
    const csv = [header, ...body]
      .map((line) => line.map((cell) => `"${cell}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fintrack-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV downloaded");
  }

  function printPDF() {
    if (rows.length === 0) {
      toast.error("Nothing to print for this period.");
      return;
    }
    toast.info("Opening print dialog — choose 'Save as PDF'.");
    setTimeout(() => window.print(), 250);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Statement-ready exports for any period."
        actions={
          <>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-[160px] rounded-xl print:hidden">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m === "all" ? "All time" : monthLabel(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" className="rounded-xl print:hidden" onClick={downloadCSV}>
              <FileSpreadsheet className="size-4" /> CSV
            </Button>
            <Button className="rounded-xl print:hidden" onClick={printPDF}>
              <Printer className="size-4" /> PDF
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Income"
          value={sum.income}
          icon={Download}
          currency={settings.currency}
          tone="emerald"
          hint={scopeLabel}
        />
        <StatCard
          label="Expense"
          value={sum.expense}
          icon={FileText}
          currency={settings.currency}
          tone="rose"
          hint={scopeLabel}
          delay={0.05}
        />
        <StatCard
          label="Net"
          value={sum.balance}
          icon={FileText}
          currency={settings.currency}
          featured
          hint={`${rows.length} transactions`}
          delay={0.1}
        />
      </div>

      <Panel title="Category summary" subtitle={scopeLabel}>
        {breakdown.length === 0 ? (
          <EmptyState title="No expenses" description="Pick another period to see a summary." />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {breakdown.map((c) => (
              <li
                key={c.key}
                className="flex items-center gap-3 rounded-2xl border border-border p-3"
              >
                <span className="size-2.5 rounded-full" style={{ background: c.color }} aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm">{c.name}</span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  {formatMoney(c.value, settings.currency)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={`Statement · ${scopeLabel}`} subtitle={`${rows.length} records`} bodyClassName="p-0">
        {rows.length === 0 ? (
          <EmptyState title="No transactions" description="Nothing recorded for this period." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs tracking-wide text-muted-foreground uppercase">
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Method</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((t) => (
                  <tr key={t.id} className="transition-colors hover:bg-muted/50">
                    <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDate(t.date)}
                    </td>
                    <td className="max-w-[280px] truncate px-5 py-3">{t.description}</td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      {getCategory(t.category, t.type).label}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">
                      {t.paymentMethod}
                    </td>
                    <td
                      className={
                        t.type === "income"
                          ? "px-5 py-3 text-right font-semibold tabular-nums text-success"
                          : "px-5 py-3 text-right font-semibold tabular-nums"
                      }
                    >
                      {t.type === "income" ? "+" : "−"}
                      {formatMoney(t.amount, settings.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
