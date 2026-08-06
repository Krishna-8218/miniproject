export type TxType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  description: string;
  /** ISO date (yyyy-mm-dd) */
  date: string;
  /** expense category key, or income source key */
  category: string;
  paymentMethod: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  /** category key, or "__overall__" for the monthly budget */
  category: string;
  amount: number;
  /** yyyy-MM */
  month: string;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  deadline?: string;
  completed: boolean;
}

export interface Settings {
  currency: string;
  theme: "light" | "dark";
  name: string;
}

export interface FinanceData {
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  settings: Settings;
}

export const OVERALL_BUDGET = "__overall__";
