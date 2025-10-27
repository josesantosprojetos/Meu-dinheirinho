import type { Transaction, Budget, Category } from "@/app/types";
import { OverviewCards } from "./overview-cards";
import { SpendingChart } from "./spending-chart";
import { RecentTransactions } from "./recent-transactions";
import { AiInsights } from "./ai-insights";

interface MainDashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  onAddTransaction: (transaction: Omit<Transaction, "id" | "date" | "userId">) => void;
}

export function MainDashboard({
  transactions,
  budgets,
  categories,
  onAddTransaction,
}: MainDashboardProps) {

  const thisMonthTransactions = transactions.filter(
    (t) => new Date(t.date).getMonth() === new Date().getMonth() && new Date(t.date).getFullYear() === new Date().getFullYear()
  );

  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        <OverviewCards transactions={thisMonthTransactions} budgets={budgets} />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
             <SpendingChart transactions={thisMonthTransactions} categories={categories} />
             <AiInsights transactions={thisMonthTransactions} budgets={budgets} />
          </div>
          <RecentTransactions
            transactions={thisMonthTransactions.slice(0, 5)}
            categories={categories}
            onAddTransaction={onAddTransaction}
          />
        </div>
      </div>
    </div>
  );
}
