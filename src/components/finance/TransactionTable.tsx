import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { EXPENSE_CATEGORIES, INCOME_SOURCES, PAYMENT_METHODS, getCategory } from "@/lib/finance/categories";
import { formatDate, formatMoney, monthKey } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import type { Transaction, TxType } from "@/lib/finance/types";
import { useShell } from "@/components/layout/AppShell";
import { EmptyState } from "./EmptyState";
import { cn } from "@/lib/utils";

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-primary/20 px-0.5 text-foreground">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

interface Props {
  /** restrict the table to one transaction type */
  only?: TxType;
  pageSize?: number;
  title?: string;
}

export function TransactionTable({ only, pageSize = 8, title }: Props) {
  const { transactions, deleteTransaction, restoreTransaction, settings } = useFinance();
  const { openTx } = useShell();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>(only ?? "all");
  const [category, setCategory] = useState("all");
  const [method, setMethod] = useState("all");
  const [month, setMonth] = useState("all");
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.date)));
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = transactions.filter((t) => {
      if (only && t.type !== only) return false;
      if (!only && type !== "all" && t.type !== type) return false;
      if (category !== "all" && t.category !== category) return false;
      if (method !== "all" && t.paymentMethod !== method) return false;
      if (month !== "all" && monthKey(t.date) !== month) return false;
      if (!q) return true;
      return [t.description, getCategory(t.category, t.type).label, String(t.amount), t.date]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.date.localeCompare(b.date);
        case "highest":
          return b.amount - a.amount;
        case "lowest":
          return a.amount - b.amount;
        default:
          return b.date.localeCompare(a.date);
      }
    });
    return sorted;
  }, [transactions, query, type, category, method, month, sort, only]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize);

  const categoryOptions = only === "income" ? INCOME_SOURCES : EXPENSE_CATEGORIES;

  function confirmDelete() {
    const tx = pendingDelete;
    setPendingDelete(null);
    if (!tx) return;
    deleteTransaction(tx.id);
    toast.success("Transaction deleted", {
      description: tx.description,
      action: { label: "Undo", onClick: () => restoreTransaction(tx) },
    });
  }

  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border p-4 sm:p-5">
        {title && <h2 className="text-base font-semibold">{title}</h2>}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by description, category, amount or date…"
            className="rounded-xl pl-9"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          {!only && (
            <Select value={type} onValueChange={(v) => (setType(v), setPage(1))}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          )}
          <Select value={category} onValueChange={(v) => (setCategory(v), setPage(1))}>
            <SelectTrigger className="rounded-xl">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {(only ? categoryOptions : [...EXPENSE_CATEGORIES, ...INCOME_SOURCES]).map((c) => (
                <SelectItem key={c.key + c.label} value={c.key}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={method} onValueChange={(v) => (setMethod(v), setPage(1))}>
            <SelectTrigger className="rounded-xl">
              <SelectValue placeholder="Payment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All methods</SelectItem>
              {PAYMENT_METHODS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={month} onValueChange={(v) => (setMonth(v), setPage(1))}>
            <SelectTrigger className="rounded-xl">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All months</SelectItem>
              {months.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="rounded-xl">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">Latest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="highest">Highest amount</SelectItem>
              <SelectItem value="lowest">Lowest amount</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Try adjusting your search or filters, or add a new transaction."
          actionLabel="Add transaction"
          onAction={() => openTx(only ?? "expense", null, Boolean(only))}
        />
      ) : (
        <>
          <div className="hidden grid-cols-[110px_minmax(0,1fr)_140px_110px_140px_130px_88px] items-center gap-3 border-b border-border px-5 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase lg:grid">
            <span>Date</span>
            <span>Description</span>
            <span>Category</span>
            <span>Type</span>
            <span>Method</span>
            <span className="text-right">Amount</span>
            <span className="text-right">Actions</span>
          </div>

          <ul className="divide-y divide-border">
            <AnimatePresence initial={false}>
              {rows.map((t, i) => {
                const meta = getCategory(t.category, t.type);
                const income = t.type === "income";
                return (
                  <motion.li
                    key={t.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25, delay: i * 0.02 }}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/50 sm:px-5 lg:grid-cols-[110px_minmax(0,1fr)_140px_110px_140px_130px_88px]"
                  >
                    <span className="order-2 hidden text-sm text-muted-foreground lg:order-none lg:block">
                      {formatDate(t.date)}
                    </span>

                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-xl lg:hidden"
                        style={{ background: `color-mix(in oklab, ${meta.color} 15%, transparent)` }}
                      >
                        <meta.icon className="size-4" style={{ color: meta.color }} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          <Highlight text={t.description} query={query} />
                        </p>
                        <p className="truncate text-xs text-muted-foreground lg:hidden">
                          {formatDate(t.date)} · {meta.label} · {t.paymentMethod}
                        </p>
                      </div>
                    </div>

                    <span className="hidden lg:block">
                      <Badge
                        variant="secondary"
                        className="gap-1.5 rounded-lg font-normal"
                        style={{
                          background: `color-mix(in oklab, ${meta.color} 14%, transparent)`,
                          color: meta.color,
                        }}
                      >
                        <meta.icon className="size-3.5" />
                        {meta.label}
                      </Badge>
                    </span>

                    <span
                      className={cn(
                        "hidden items-center gap-1 text-xs font-medium lg:flex",
                        income ? "text-success" : "text-destructive",
                      )}
                    >
                      {income ? (
                        <ArrowUpRight className="size-3.5" />
                      ) : (
                        <ArrowDownRight className="size-3.5" />
                      )}
                      {income ? "Income" : "Expense"}
                    </span>

                    <span className="hidden text-sm text-muted-foreground lg:block">
                      {t.paymentMethod}
                    </span>

                    <span
                      className={cn(
                        "order-1 text-right text-sm font-semibold tabular-nums lg:order-none",
                        income ? "text-success" : "text-foreground",
                      )}
                    >
                      {income ? "+" : "−"}
                      {formatMoney(t.amount, settings.currency)}
                    </span>

                    <span className="order-3 col-span-2 flex justify-end gap-1 lg:order-none lg:col-span-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-8 rounded-lg"
                        aria-label="Edit"
                        onClick={() => openTx(t.type, t, Boolean(only))}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-8 rounded-lg text-destructive hover:text-destructive"
                        aria-label="Delete"
                        onClick={() => setPendingDelete(t)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, filtered.length)}{" "}
              of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="size-8 rounded-lg"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="px-2 text-xs tabular-nums">
                {current} / {totalPages}
              </span>
              <Button
                size="icon"
                variant="ghost"
                className="size-8 rounded-lg"
                disabled={current === totalPages}
                onClick={() => setPage(current + 1)}
                aria-label="Next page"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete?.description} · you can undo this right after deleting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogFooter>
      </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
