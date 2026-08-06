import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { getCategory } from "@/lib/finance/categories";
import { formatDate, formatMoney } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";

const PAGES = [
  { label: "Dashboard", to: "/" },
  { label: "Income", to: "/income" },
  { label: "Expenses", to: "/expenses" },
  { label: "Transactions", to: "/transactions" },
  { label: "Analytics", to: "/analytics" },
  { label: "Budget", to: "/budget" },
  { label: "Savings Goals", to: "/goals" },
  { label: "Reports", to: "/reports" },
  { label: "Settings", to: "/settings" },
] as const;

export function GlobalSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { transactions, settings } = useFinance();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions.slice(0, 6);
    return transactions
      .filter((t) =>
        [t.description, getCategory(t.category, t.type).label, String(t.amount), t.date]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 8);
  }, [query, transactions]);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search transactions or jump to a page…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Pages">
          {PAGES.map((p) => (
            <CommandItem
              key={p.to}
              value={p.label}
              onSelect={() => {
                onOpenChange(false);
                void navigate({ to: p.to });
              }}
            >
              {p.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Transactions">
          {results.map((t) => (
            <CommandItem
              key={t.id}
              value={`${t.description} ${t.amount} ${t.id}`}
              onSelect={() => {
                onOpenChange(false);
                void navigate({ to: "/transactions" });
              }}
            >
              <span className="truncate">{t.description}</span>
              <span className="ml-auto text-xs text-muted-foreground">{formatDate(t.date)}</span>
              <span
                className={
                  t.type === "income"
                    ? "ml-3 text-xs font-medium text-success"
                    : "ml-3 text-xs font-medium text-destructive"
                }
              >
                {t.type === "income" ? "+" : "-"}
                {formatMoney(t.amount, settings.currency)}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
