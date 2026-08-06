import {
  Utensils,
  ShoppingBag,
  Plane,
  GraduationCap,
  HeartPulse,
  ReceiptText,
  Clapperboard,
  Home,
  Laptop,
  Boxes,
  Briefcase,
  TrendingUp,
  Gift,
  Coins,
  Building2,
  type LucideIcon,
} from "lucide-react";

export interface CategoryMeta {
  key: string;
  label: string;
  icon: LucideIcon;
  /** css color value */
  color: string;
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  { key: "food", label: "Food", icon: Utensils, color: "oklch(0.68 0.17 40)" },
  { key: "shopping", label: "Shopping", icon: ShoppingBag, color: "oklch(0.64 0.19 320)" },
  { key: "travel", label: "Travel", icon: Plane, color: "oklch(0.66 0.15 220)" },
  { key: "education", label: "Education", icon: GraduationCap, color: "oklch(0.6 0.17 265)" },
  { key: "medical", label: "Medical", icon: HeartPulse, color: "oklch(0.63 0.2 15)" },
  { key: "bills", label: "Bills", icon: ReceiptText, color: "oklch(0.72 0.14 90)" },
  {
    key: "entertainment",
    label: "Entertainment",
    icon: Clapperboard,
    color: "oklch(0.65 0.18 350)",
  },
  { key: "rent", label: "Rent", icon: Home, color: "oklch(0.6 0.13 195)" },
  { key: "electronics", label: "Electronics", icon: Laptop, color: "oklch(0.62 0.13 250)" },
  { key: "others", label: "Others", icon: Boxes, color: "oklch(0.62 0.03 258)" },
];

export const INCOME_SOURCES: CategoryMeta[] = [
  { key: "salary", label: "Salary", icon: Briefcase, color: "oklch(0.66 0.15 163)" },
  { key: "freelance", label: "Freelance", icon: Laptop, color: "oklch(0.66 0.14 200)" },
  { key: "investment", label: "Investment", icon: TrendingUp, color: "oklch(0.68 0.15 145)" },
  { key: "business", label: "Business", icon: Building2, color: "oklch(0.64 0.14 175)" },
  { key: "gift", label: "Gift", icon: Gift, color: "oklch(0.68 0.16 330)" },
  { key: "other", label: "Other", icon: Coins, color: "oklch(0.62 0.03 258)" },
];

export const PAYMENT_METHODS = [
  "Cash",
  "Credit Card",
  "Debit Card",
  "UPI",
  "Net Banking",
  "Wallet",
] as const;

const expenseMap = new Map(EXPENSE_CATEGORIES.map((c) => [c.key, c]));
const incomeMap = new Map(INCOME_SOURCES.map((c) => [c.key, c]));

export function getCategory(key: string, type: "income" | "expense" = "expense"): CategoryMeta {
  const found = type === "income" ? incomeMap.get(key) : expenseMap.get(key);
  return (
    found ?? {
      key,
      label: key ? key.charAt(0).toUpperCase() + key.slice(1) : "Other",
      icon: Boxes,
      color: "oklch(0.62 0.03 258)",
    }
  );
}
