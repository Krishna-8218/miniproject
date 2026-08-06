import type { Budget, FinanceData, Goal, Transaction } from "./types";
import { OVERALL_BUDGET } from "./types";
import { uid } from "./format";

/** Realistic starter data so the dashboard is never empty on first visit. */
export function seedData(): FinanceData {
  const now = new Date();
  const iso = (monthsAgo: number, day: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
    return d.toISOString().slice(0, 10);
  };

  const raw: Array<[number, number, "income" | "expense", number, string, string, string]> = [
    [0, 1, "income", 82000, "Monthly salary", "salary", "Net Banking"],
    [0, 4, "income", 18500, "Website redesign project", "freelance", "UPI"],
    [0, 2, "expense", 24000, "Apartment rent", "rent", "Net Banking"],
    [0, 3, "expense", 3480, "Weekly groceries", "food", "Credit Card"],
    [0, 5, "expense", 1299, "Streaming subscriptions", "entertainment", "Credit Card"],
    [0, 6, "expense", 6400, "Noise cancelling headphones", "electronics", "Credit Card"],
    [0, 8, "expense", 2150, "Electricity bill", "bills", "UPI"],
    [0, 9, "expense", 890, "Cab rides", "travel", "Wallet"],
    [0, 11, "expense", 4200, "Winter jacket", "shopping", "Debit Card"],
    [0, 12, "expense", 1500, "Dentist visit", "medical", "Cash"],
    [1, 1, "income", 82000, "Monthly salary", "salary", "Net Banking"],
    [1, 7, "income", 9200, "Dividend payout", "investment", "Net Banking"],
    [1, 2, "expense", 24000, "Apartment rent", "rent", "Net Banking"],
    [1, 6, "expense", 5120, "Groceries & essentials", "food", "Credit Card"],
    [1, 10, "expense", 7600, "Weekend trip to Goa", "travel", "Credit Card"],
    [1, 14, "expense", 2400, "Online course", "education", "UPI"],
    [1, 18, "expense", 1980, "Internet + mobile", "bills", "UPI"],
    [2, 1, "income", 78000, "Monthly salary", "salary", "Net Banking"],
    [2, 3, "expense", 24000, "Apartment rent", "rent", "Net Banking"],
    [2, 9, "expense", 4300, "Dining out", "food", "Credit Card"],
    [2, 15, "expense", 3100, "Sneakers", "shopping", "Debit Card"],
    [2, 21, "expense", 1750, "Concert tickets", "entertainment", "Wallet"],
    [3, 1, "income", 78000, "Monthly salary", "salary", "Net Banking"],
    [3, 5, "expense", 24000, "Apartment rent", "rent", "Net Banking"],
    [3, 12, "expense", 6800, "Health checkup", "medical", "Debit Card"],
    [3, 16, "expense", 2900, "Groceries", "food", "UPI"],
    [4, 1, "income", 78000, "Monthly salary", "salary", "Net Banking"],
    [4, 4, "expense", 24000, "Apartment rent", "rent", "Net Banking"],
    [4, 13, "expense", 5400, "Flight booking", "travel", "Credit Card"],
    [5, 1, "income", 75000, "Monthly salary", "salary", "Net Banking"],
    [5, 2, "expense", 24000, "Apartment rent", "rent", "Net Banking"],
    [5, 19, "expense", 3600, "Home electronics", "electronics", "Credit Card"],
  ];

  const transactions: Transaction[] = raw.map(
    ([m, day, type, amount, description, category, paymentMethod]) => ({
      id: uid(),
      type,
      amount,
      description,
      category,
      paymentMethod,
      date: iso(m, day),
      createdAt: new Date().toISOString(),
    }),
  );

  const month = now.toISOString().slice(0, 7);
  const budgets: Budget[] = [
    { id: uid(), category: OVERALL_BUDGET, amount: 55000, month },
    { id: uid(), category: "food", amount: 8000, month },
    { id: uid(), category: "shopping", amount: 5000, month },
    { id: uid(), category: "travel", amount: 4000, month },
    { id: uid(), category: "entertainment", amount: 2000, month },
  ];

  const goals: Goal[] = [
    { id: uid(), name: "Emergency Fund", target: 300000, saved: 185000, completed: false },
    { id: uid(), name: "MacBook Pro", target: 220000, saved: 96000, completed: false },
    { id: uid(), name: "Japan Trip 2027", target: 400000, saved: 72000, completed: false },
  ];

  return {
    transactions: transactions.sort((a, b) => b.date.localeCompare(a.date)),
    budgets,
    goals,
    settings: { currency: "INR", theme: "light", name: "Alex Morgan" },
  };
}
