import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Moon, RotateCcw, Sun, Upload, User } from "lucide-react";
import { toast } from "sonner";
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
import { PageHeader } from "@/components/finance/PageHeader";
import { Panel } from "@/components/finance/Panel";
import { useFinance } from "@/lib/finance/store";
import { CURRENCIES } from "@/lib/finance/format";
import type { FinanceData } from "@/lib/finance/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — FinTrack Expense Tracker" },
      {
        name: "description",
        content: "Set your name, currency and theme, back up your data or reset the tracker.",
      },
      { property: "og:title", content: "Settings — FinTrack Expense Tracker" },
      { property: "og:description", content: "Profile, currency, theme and data controls." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, updateSettings, transactions, budgets, goals, replaceAll, resetAll } =
    useFinance();
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function exportJSON() {
    const data: FinanceData = { transactions, budgets, goals, settings };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fintrack-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup downloaded");
  }

  function importJSON(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as FinanceData;
        if (!Array.isArray(parsed.transactions)) throw new Error("bad file");
        replaceAll({
          transactions: parsed.transactions,
          budgets: parsed.budgets ?? [],
          goals: parsed.goals ?? [],
          settings: { ...settings, ...(parsed.settings ?? {}) },
        });
        toast.success("Backup restored");
      } catch {
        toast.error("That file isn't a valid FinTrack backup.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Make the tracker yours." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Profile" subtitle="Shown on your dashboard">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Display name</Label>
              <div className="flex items-center gap-2">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <User className="size-4" />
                </span>
                <Input
                  id="name"
                  value={settings.name}
                  onChange={(e) => updateSettings({ name: e.target.value })}
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select
                value={settings.currency}
                onValueChange={(v) => updateSettings({ currency: v })}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CURRENCIES).map(([code, c]) => (
                    <SelectItem key={code} value={code}>
                      {c.symbol} · {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Panel>

        <Panel title="Appearance" subtitle="Light or dark, your call" delay={0.05}>
          <div className="grid grid-cols-2 gap-3">
            {(["light", "dark"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => updateSettings({ theme: mode })}
                className={
                  settings.theme === mode
                    ? "lift rounded-2xl border-2 border-primary bg-primary/5 p-4 text-left"
                    : "lift rounded-2xl border border-border p-4 text-left"
                }
              >
                <span className="grid size-10 place-items-center rounded-xl bg-muted">
                  {mode === "light" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </span>
                <p className="mt-3 text-sm font-semibold capitalize">{mode} mode</p>
                <p className="text-xs text-muted-foreground">
                  {mode === "light" ? "Bright and airy" : "Easy on the eyes"}
                </p>
              </button>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Your data" subtitle="Everything is stored locally in this browser" delay={0.1}>
        <div className="grid gap-3 sm:grid-cols-3">
          <Button variant="outline" className="rounded-xl" onClick={exportJSON}>
            <Download className="size-4" /> Export backup
          </Button>
          <Button variant="outline" className="rounded-xl" onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" /> Import backup
          </Button>
          <Button
            variant="destructive"
            className="rounded-xl"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw className="size-4" /> Reset data
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importJSON(file);
              e.target.value = "";
            }}
          />
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {transactions.length} transactions · {budgets.length} budgets · {goals.length} goals
        </p>
      </Panel>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset everything?</AlertDialogTitle>
            <AlertDialogDescription>
              This clears all transactions, budgets and goals from this browser and restores the
              demo data. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl"
              onClick={() => {
                resetAll();
                toast.success("Data reset");
              }}
            >
              Reset data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
