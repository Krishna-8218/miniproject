import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowUp,
  BarChart3,
  Bell,
  FileText,
  LayoutDashboard,
  Menu,
  Moon,
  PiggyBank,
  Plus,
  Receipt,
  Search,
  Settings as SettingsIcon,
  Sun,
  Target,
  Wallet,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useFinance } from "@/lib/finance/store";
import { cn } from "@/lib/utils";
import { TransactionDialog, type TxDialogState } from "@/components/finance/TransactionDialog";
import { GlobalSearch } from "@/components/finance/GlobalSearch";
import type { Transaction, TxType } from "@/lib/finance/types";
import { useEffect } from "react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/income", label: "Income", icon: ArrowUpRight },
  { to: "/expenses", label: "Expenses", icon: ArrowDownRight },
  { to: "/transactions", label: "Transactions", icon: Receipt },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/budget", label: "Budget", icon: Wallet },
  { to: "/goals", label: "Savings Goals", icon: Target },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

interface ShellContextValue {
  openTx: (type?: TxType, editing?: Transaction | null, lockType?: boolean) => void;
  openSearch: () => void;
}
const ShellContext = createContext<ShellContextValue | null>(null);
export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used within AppShell");
  return ctx;
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "text-sidebar-primary-foreground"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId="nav-active"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-xl gradient-brand shadow-[var(--shadow-soft)]"
              />
            )}
            <item.icon className="size-4.5 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-1 py-1">
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl gradient-brand text-primary-foreground">
        <PiggyBank className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold tracking-tight">FinTrack</p>
        <p className="truncate text-xs text-muted-foreground">Personal finance</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { settings, updateSettings, hydrated } = useFinance();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [tx, setTx] = useState<TxDialogState>({ open: false, type: "expense", editing: null });
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const openTx = useCallback(
    (type: TxType = "expense", editing: Transaction | null = null, lockType = false) =>
      setTx({ open: true, type, editing, lockType }),
    [],
  );
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const value = useMemo(() => ({ openTx, openSearch }), [openTx, openSearch]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const dark = settings.theme === "dark";

  return (
    <ShellContext.Provider value={value}>
      <div className="min-h-screen bg-grid">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col gap-6 border-r border-sidebar-border bg-sidebar/80 p-4 backdrop-blur-xl lg:flex">
          <Brand />
          <NavItems />
          <div className="mt-auto rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-4">
            <p className="text-xs font-medium">Stay on budget</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Log expenses daily to keep your monthly plan on track.
            </p>
            <Button
              size="sm"
              className="mt-3 w-full rounded-xl"
              onClick={() => openTx("expense")}
            >
              <Plus className="size-4" /> Add transaction
            </Button>
          </div>
        </aside>

        {/* Mobile drawer */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-72 bg-sidebar p-4">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div className="mb-6">
              <Brand />
            </div>
            <NavItems onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="lg:pl-64">
          {/* Topbar */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass sticky top-0 z-30 flex items-center gap-3 rounded-none border-x-0 border-t-0 px-4 py-3 sm:px-6"
          >
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </Button>

            <button
              onClick={() => setSearchOpen(true)}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-background"
            >
              <Search className="size-4 shrink-0" />
              <span className="truncate">Search transactions…</span>
              <kbd className="ml-auto hidden shrink-0 rounded-md border border-border px-1.5 py-0.5 text-[10px] sm:block">
                ⌘K
              </kbd>
            </button>

            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl"
              aria-label="Toggle theme"
              onClick={() => updateSettings({ theme: dark ? "light" : "dark" })}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={dark ? "moon" : "sun"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {dark ? <Moon className="size-5" /> : <Sun className="size-5" />}
                </motion.span>
              </AnimatePresence>
            </Button>

            <Button variant="ghost" size="icon" className="hidden rounded-xl sm:inline-flex">
              <Bell className="size-5" />
            </Button>

            <span className="grid size-9 shrink-0 place-items-center rounded-full gradient-emerald text-sm font-semibold text-primary-foreground">
              {(settings.name || "A").charAt(0).toUpperCase()}
            </span>
          </motion.header>

          <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                {hydrated ? children : <ShellSkeleton />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Floating action button */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 18 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => openTx("expense")}
          aria-label="Add transaction"
          className="fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full gradient-brand text-primary-foreground shadow-[var(--shadow-lift)]"
        >
          <Plus className="size-6" />
        </motion.button>

        <AnimatePresence>
          {showTop && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll to top"
              className="glass fixed right-5 bottom-24 z-40 grid size-11 place-items-center rounded-full"
            >
              <ArrowUp className="size-5" />
            </motion.button>
          )}
        </AnimatePresence>

        <TransactionDialog state={tx} onOpenChange={(open) => setTx((s) => ({ ...s, open }))} />
        <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
      </div>
    </ShellContext.Provider>
  );
}

function ShellSkeleton() {
  return (
    <div className="space-y-6">
      <div className="shimmer h-10 w-56 rounded-xl bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="shimmer h-32 rounded-3xl bg-muted" />
        ))}
      </div>
      <div className="shimmer h-80 rounded-3xl bg-muted" />
    </div>
  );
}

export { X };
