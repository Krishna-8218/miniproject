import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CheckCircle2, Plus, Target, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/finance/PageHeader";
import { Panel } from "@/components/finance/Panel";
import { StatCard } from "@/components/finance/StatCard";
import { EmptyState } from "@/components/finance/EmptyState";
import { useFinance } from "@/lib/finance/store";
import { formatDate, formatMoney } from "@/lib/finance/format";

export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { title: "Savings Goals — FinTrack Expense Tracker" },
      {
        name: "description",
        content: "Create savings goals, add contributions and watch progress fill up in real time.",
      },
      { property: "og:title", content: "Savings Goals — FinTrack Expense Tracker" },
      { property: "og:description", content: "Goal tracking with contributions and deadlines." },
    ],
  }),
  component: GoalsPage,
});

function GoalsPage() {
  const { goals, settings, upsertGoal, deleteGoal, contributeGoal } = useFinance();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [deadline, setDeadline] = useState("");
  const [contribution, setContribution] = useState<Record<string, string>>({});

  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const completed = goals.filter((g) => g.saved >= g.target).length;

  function createGoal() {
    const t = Number(target);
    if (!name.trim() || !t || t <= 0) {
      toast.error("Add a name and a target amount.");
      return;
    }
    upsertGoal({
      name: name.trim(),
      target: t,
      saved: Number(saved) || 0,
      completed: (Number(saved) || 0) >= t,
      ...(deadline ? { deadline } : {}),
    });
    toast.success("Goal created");
    setOpen(false);
    setName("");
    setTarget("");
    setSaved("");
    setDeadline("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Savings Goals"
        subtitle="Turn intentions into funded plans."
        actions={
          <Button className="rounded-xl" onClick={() => setOpen(true)}>
            <Plus className="size-4" /> New goal
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total saved"
          value={totalSaved}
          icon={TrendingUp}
          currency={settings.currency}
          featured
          hint={`of ${formatMoney(totalTarget, settings.currency)}`}
        />
        <StatCard
          label="Remaining"
          value={Math.max(0, totalTarget - totalSaved)}
          icon={Target}
          currency={settings.currency}
          tone="brand"
          delay={0.05}
        />
        <StatCard
          label="Goals completed"
          value={completed}
          icon={CheckCircle2}
          tone="emerald"
          hint={`${goals.length} total goals`}
          delay={0.1}
        />
      </div>

      {goals.length === 0 ? (
        <Panel title="Your goals">
          <EmptyState
            icon={Target}
            title="No savings goals yet"
            description="Create a goal for your next trip, gadget or emergency fund."
            actionLabel="Create goal"
            onAction={() => setOpen(true)}
          />
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((g, i) => {
            const pct = Math.min(100, (g.saved / g.target) * 100);
            const done = g.saved >= g.target;
            return (
              <motion.article
                key={g.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="surface lift flex flex-col gap-4 p-5"
              >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold">{g.name}</h3>
                    <p className="truncate text-xs text-muted-foreground">
                      {g.deadline ? `Target date ${formatDate(g.deadline)}` : "No deadline"}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      deleteGoal(g.id);
                      toast.success("Goal deleted");
                    }}
                    aria-label={`Delete ${g.name}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <div>
                  <div className="flex items-end justify-between gap-2">
                    <span className="text-xl font-semibold tabular-nums">
                      {formatMoney(g.saved, settings.currency)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      of {formatMoney(g.target, settings.currency)}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                      className={
                        done
                          ? "h-full rounded-full gradient-emerald"
                          : "h-full rounded-full gradient-brand"
                      }
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {done ? "Goal reached 🎉" : `${Math.round(pct)}% funded`}
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    inputMode="decimal"
                    placeholder="Add amount"
                    className="rounded-xl"
                    value={contribution[g.id] ?? ""}
                    onChange={(e) => setContribution((p) => ({ ...p, [g.id]: e.target.value }))}
                  />
                  <Button
                    className="shrink-0 rounded-xl"
                    onClick={() => {
                      const value = Number(contribution[g.id]);
                      if (!value || value <= 0) {
                        toast.error("Enter an amount to add.");
                        return;
                      }
                      contributeGoal(g.id, value);
                      setContribution((p) => ({ ...p, [g.id]: "" }));
                      toast.success(`${formatMoney(value, settings.currency)} added to ${g.name}`);
                    }}
                  >
                    Add
                  </Button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New savings goal</DialogTitle>
            <DialogDescription>Name it, set a target, and start funding it.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="goal-name">Goal name</Label>
              <Input
                id="goal-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Emergency fund"
                className="rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="goal-target">Target</Label>
                <Input
                  id="goal-target"
                  type="number"
                  min="0"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="50000"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal-saved">Already saved</Label>
                <Input
                  id="goal-saved"
                  type="number"
                  min="0"
                  value={saved}
                  onChange={(e) => setSaved(e.target.value)}
                  placeholder="0"
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-deadline">Target date (optional)</Label>
              <Input
                id="goal-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button className="rounded-xl" onClick={createGoal}>
              Create goal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
