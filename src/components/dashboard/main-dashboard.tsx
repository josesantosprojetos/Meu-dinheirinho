import type { Transaction, Budget, Category } from "@/app/types";
import { OverviewCards } from "./overview-cards";
import { SpendingChart } from "./spending-chart";
import { RecentTransactions } from "./recent-transactions";
import { Card } from "../ui/card";

type TransactionInput = Omit<Transaction, "id" | "date" | "userId" | "status">;

interface MainDashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  onSaveTransaction: (transaction: TransactionInput, id?: string) => void;
  onDeleteTransaction: (id: string) => void;
}

export function MainDashboard({
  transactions,
  budgets,
  categories,
  onSaveTransaction,
  onDeleteTransaction,
}: MainDashboardProps) {

  return (
    <div className="grid auto-rows-max items-start gap-4 pt-4 md:gap-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewCards transactions={transactions} budgets={budgets} />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="lg:col-span-1 xl:col-span-2">
            <SpendingChart transactions={transactions} categories={categories} />
          </Card>
          <div className="lg:col-span-1 xl:col-span-1">
            <RecentTransactions
              transactions={transactions.slice(0, 5)}
              categories={categories}
              onSaveTransaction={onSaveTransaction}
              onDeleteTransaction={onDeleteTransaction}
            />
          </div>
      </div>
    </div>
  );
}
