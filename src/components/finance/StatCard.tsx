import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { CountUp } from "./CountUp";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  currency?: string | undefined;
  tone?: "brand" | "emerald" | "rose" | "neutral";
  hint?: string | undefined;
  delay?: number;
  featured?: boolean;
}

const toneRing: Record<string, string> = {
  brand: "text-primary bg-primary/10",
  emerald: "text-success bg-success/12",
  rose: "text-destructive bg-destructive/12",
  neutral: "text-muted-foreground bg-muted",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  currency,
  tone = "neutral",
  hint,
  delay = 0,
  featured,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "surface lift relative overflow-hidden p-5",
        featured && "gradient-brand border-transparent text-primary-foreground",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn(
              "text-xs font-medium tracking-wide uppercase",
              featured ? "text-primary-foreground/75" : "text-muted-foreground",
            )}
          >
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-semibold tracking-tight tabular-nums">
            <CountUp value={value} currency={currency} />
          </p>
          {hint && (
            <p
              className={cn(
                "mt-1 text-xs",
                featured ? "text-primary-foreground/70" : "text-muted-foreground",
              )}
            >
              {hint}
            </p>
          )}
        </div>
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-2xl",
            featured ? "bg-primary-foreground/15 text-primary-foreground" : toneRing[tone],
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
    </motion.div>
  );
}
