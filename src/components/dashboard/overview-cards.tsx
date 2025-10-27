import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Transaction, Budget } from "@/app/types";
import { DollarSign, PiggyBank, TrendingDown, TrendingUp } from "lucide-react";
import { Progress } from "../ui/progress";

interface OverviewCardsProps {
  transactions: Transaction[];
  budgets: Budget[];
}

export function OverviewCards({ transactions, budgets }: OverviewCardsProps) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const budgetRemaining = totalBudget > 0 ? totalBudget - totalExpenses : 0;
  const savings = totalIncome - totalExpenses;
  const budgetProgress = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-headline">
            {formatCurrency(totalIncome)}
          </div>
          <p className="text-xs text-muted-foreground">neste mês</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Despesas Totais</CardTitle>
          <TrendingDown className="h-4 w-4 text-muted-foreground text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-headline">
            {formatCurrency(totalExpenses)}
          </div>
          <p className="text-xs text-muted-foreground">neste mês</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Orçamento Restante</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold font-headline ${
              budgetRemaining < 0 ? "text-red-500" : ""
            }`}
          >
            {formatCurrency(budgetRemaining)}
          </div>
           {totalBudget > 0 ? (
            <>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(totalExpenses)} de {formatCurrency(totalBudget)} usados
              </p>
              <Progress value={budgetProgress} className="mt-2 h-2" />
            </>
          ) : (
            <p className="text-xs text-muted-foreground">Sem orçamento definido</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Economias</CardTitle>
          <PiggyBank className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold font-headline ${
              savings < 0 ? "text-red-500" : "text-green-500"
            }`}
          >
            {formatCurrency(savings)}
          </div>
          <p className="text-xs text-muted-foreground">neste mês</p>
        </CardContent>
      </Card>
    </>
  );
}
