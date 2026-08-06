import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/finance/PageHeader";
import { TransactionTable } from "@/components/finance/TransactionTable";
import { useShell } from "@/components/layout/AppShell";

export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — FinTrack Expense Tracker" },
      {
        name: "description",
        content:
          "Search, filter, sort and manage every income and expense record in one modern table.",
      },
      { property: "og:title", content: "Transactions — FinTrack Expense Tracker" },
      { property: "og:description", content: "Search, filter and sort your full money history." },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const { openTx } = useShell();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        subtitle="Search, filter and manage everything in one place."
        actions={
          <Button className="rounded-xl" onClick={() => openTx("expense", null)}>
            <Plus className="size-4" /> New
          </Button>
        }
      />
      <TransactionTable pageSize={10} />
    </div>
  );
}
