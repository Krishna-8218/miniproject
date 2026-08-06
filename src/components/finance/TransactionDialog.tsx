import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EXPENSE_CATEGORIES, INCOME_SOURCES, PAYMENT_METHODS } from "@/lib/finance/categories";
import { currencySymbol, todayISO } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import type { Transaction, TxType } from "@/lib/finance/types";

export interface TxDialogState {
  open: boolean;
  type: TxType;
  editing?: Transaction | null;
  lockType?: boolean;
}

interface Props {
  state: TxDialogState;
  onOpenChange: (open: boolean) => void;
}

const blank = (type: TxType) => ({
  amount: "",
  description: "",
  date: todayISO(),
  category: type === "income" ? "salary" : "food",
  paymentMethod: "UPI" as string,
});

export function TransactionDialog({ state, onOpenChange }: Props) {
  const { addTransaction, updateTransaction, settings } = useFinance();
  const [type, setType] = useState<TxType>(state.type);
  const [form, setForm] = useState(blank(state.type));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!state.open) return;
    const editing = state.editing;
    setType(editing ? editing.type : state.type);
    setForm(
      editing
        ? {
            amount: String(editing.amount),
            description: editing.description,
            date: editing.date,
            category: editing.category,
            paymentMethod: editing.paymentMethod,
          }
        : blank(state.type),
    );
    setErrors({});
  }, [state.open, state.type, state.editing]);

  const categories = type === "income" ? INCOME_SOURCES : EXPENSE_CATEGORIES;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    const amount = Number(form.amount);
    if (!form.amount || Number.isNaN(amount) || amount <= 0)
      next["amount"] = "Enter an amount greater than 0";
    if (!form.description.trim()) next["description"] = "Description is required";
    if (!form.date) next["date"] = "Pick a date";
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = {
      type,
      amount,
      description: form.description.trim(),
      date: form.date,
      category: form.category,
      paymentMethod: form.paymentMethod,
    };

    if (state.editing) {
      updateTransaction(state.editing.id, payload);
      toast.success("Transaction updated");
    } else {
      addTransaction(payload);
      toast.success(type === "income" ? "Income added" : "Expense added");
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {state.editing ? "Edit transaction" : type === "income" ? "Add income" : "Add expense"}
          </DialogTitle>
          <DialogDescription>
            Everything is stored locally on this device and saved automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          {!state.lockType && (
            <Tabs
              value={type}
              onValueChange={(v) => {
                const t = v as TxType;
                setType(t);
                setForm((f) => ({ ...f, category: t === "income" ? "salary" : "food" }));
              }}
            >
              <TabsList className="grid w-full grid-cols-2 rounded-xl">
                <TabsTrigger value="expense" className="rounded-lg">
                  Expense
                </TabsTrigger>
                <TabsTrigger value="income" className="rounded-lg">
                  Income
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount</Label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
                  {currencySymbol(settings.currency)}
                </span>
                <Input
                  id="amount"
                  inputMode="decimal"
                  autoFocus
                  className="pl-7"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="0.00"
                />
              </div>
              {errors["amount"] && (
                <p className="text-xs text-destructive">{errors["amount"]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
              {errors["date"] && <p className="text-xs text-destructive">{errors["date"]}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder={type === "income" ? "Monthly salary" : "Weekly groceries"}
            />
            {errors["description"] && (
              <p className="text-xs text-destructive">{errors["description"]}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>{type === "income" ? "Income source" : "Category"}</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.key} value={c.key}>
                      <span className="flex items-center gap-2">
                        <c.icon className="size-4" style={{ color: c.color }} />
                        {c.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Payment method</Label>
              <Select
                value={form.paymentMethod}
                onValueChange={(v) => setForm((f) => ({ ...f, paymentMethod: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              className="rounded-xl"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="rounded-xl">
              {state.editing ? "Save changes" : "Add transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
