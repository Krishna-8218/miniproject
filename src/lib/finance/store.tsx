import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Budget, FinanceData, Goal, Settings, Transaction } from "./types";
import { uid } from "./format";
import { seedData } from "./seed";

const STORAGE_KEY = "fintrack.data.v1";

const defaultSettings: Settings = { currency: "INR", theme: "light", name: "Alex Morgan" };

const emptyData: FinanceData = {
  transactions: [],
  budgets: [],
  goals: [],
  settings: defaultSettings,
};

function load(): FinanceData {
  if (typeof window === "undefined") return emptyData;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedData();
    const parsed = JSON.parse(raw) as Partial<FinanceData>;
    return {
      transactions: parsed.transactions ?? [],
      budgets: parsed.budgets ?? [],
      goals: parsed.goals ?? [],
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return emptyData;
  }
}

interface FinanceContextValue extends FinanceData {
  hydrated: boolean;
  addTransaction: (tx: Omit<Transaction, "id" | "createdAt">) => Transaction;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => Transaction | undefined;
  restoreTransaction: (tx: Transaction) => void;
  upsertBudget: (b: Omit<Budget, "id"> & { id?: string }) => void;
  deleteBudget: (id: string) => void;
  upsertGoal: (g: Omit<Goal, "id"> & { id?: string }) => void;
  deleteGoal: (id: string) => void;
  contributeGoal: (id: string, amount: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  replaceAll: (data: FinanceData) => void;
  resetAll: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<FinanceData>(emptyData);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from local storage after mount (avoids SSR mismatch).
  useEffect(() => {
    setData(load());
    setHydrated(true);
  }, []);

  // Auto-save on every change.
  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, hydrated]);

  // Theme class sync.
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", data.settings.theme === "dark");
  }, [data.settings.theme, hydrated]);

  const addTransaction: FinanceContextValue["addTransaction"] = useCallback((tx) => {
    const full: Transaction = { ...tx, id: uid(), createdAt: new Date().toISOString() };
    setData((d) => ({ ...d, transactions: [full, ...d.transactions] }));
    return full;
  }, []);

  const updateTransaction = useCallback((id: string, patch: Partial<Transaction>) => {
    setData((d) => ({
      ...d,
      transactions: d.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTransaction = useCallback(
    (id: string) => {
      const existing = data.transactions.find((t) => t.id === id);
      setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }));
      return existing;
    },
    [data.transactions],
  );

  const restoreTransaction = useCallback((tx: Transaction) => {
    setData((d) => ({ ...d, transactions: [tx, ...d.transactions] }));
  }, []);

  const upsertBudget: FinanceContextValue["upsertBudget"] = useCallback((b) => {
    setData((d) => {
      const existing = d.budgets.find(
        (x) => (b.id && x.id === b.id) || (x.category === b.category && x.month === b.month),
      );
      if (existing) {
        return {
          ...d,
          budgets: d.budgets.map((x) => (x.id === existing.id ? { ...x, ...b, id: x.id } : x)),
        };
      }
      return { ...d, budgets: [...d.budgets, { ...b, id: uid() }] };
    });
  }, []);

  const deleteBudget = useCallback((id: string) => {
    setData((d) => ({ ...d, budgets: d.budgets.filter((b) => b.id !== id) }));
  }, []);

  const upsertGoal: FinanceContextValue["upsertGoal"] = useCallback((g) => {
    setData((d) => {
      if (g.id && d.goals.some((x) => x.id === g.id)) {
        return {
          ...d,
          goals: d.goals.map((x) => (x.id === g.id ? { ...x, ...g, id: x.id } : x)),
        };
      }
      return { ...d, goals: [...d.goals, { ...g, id: uid() }] };
    });
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setData((d) => ({ ...d, goals: d.goals.filter((g) => g.id !== id) }));
  }, []);

  const contributeGoal = useCallback((id: string, amount: number) => {
    setData((d) => ({
      ...d,
      goals: d.goals.map((g) => {
        if (g.id !== id) return g;
        const saved = Math.max(0, g.saved + amount);
        return { ...g, saved, completed: saved >= g.target };
      }),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const replaceAll = useCallback((next: FinanceData) => setData(next), []);
  const resetAll = useCallback(
    () => setData({ ...emptyData, settings: { ...defaultSettings } }),
    [],
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      ...data,
      hydrated,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      restoreTransaction,
      upsertBudget,
      deleteBudget,
      upsertGoal,
      deleteGoal,
      contributeGoal,
      updateSettings,
      replaceAll,
      resetAll,
    }),
    [
      data,
      hydrated,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      restoreTransaction,
      upsertBudget,
      deleteBudget,
      upsertGoal,
      deleteGoal,
      contributeGoal,
      updateSettings,
      replaceAll,
      resetAll,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside FinanceProvider");
  return ctx;
}
