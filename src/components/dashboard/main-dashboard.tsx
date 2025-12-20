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
    <div className="flex flex-col gap-4 md:gap-8 pt-4">
      {/* Overview Cards using Grid for better responsiveness */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <OverviewCards transactions={transactions} budgets={budgets} />
      </div>
      
      {/* Main Content Area - Chart and Recent Transactions */}
      <div className="flex flex-col lg:flex-row gap-4 md:gap-8">
          <div className="w-full lg:w-2/3">
            <Card>
                <SpendingChart transactions={transactions} categories={categories} />
            </Card>
          </div>
          <div className="w-full lg:w-1/3">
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
