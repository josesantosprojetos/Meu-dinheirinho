"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Transaction, Budget } from "@/app/types";
import { getFinancialOverviewAction } from "@/app/actions";
import { WandSparkles } from "lucide-react";

interface AiInsightsProps {
  transactions: Transaction[];
  budgets: Budget[];
}

interface FinancialOverview {
  summary: string;
}

export function AiInsights({ transactions, budgets }: AiInsightsProps) {
  const [overview, setOverview] = useState<FinancialOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOverview() {
      setLoading(true);
      setError(null);

      const totalIncome = transactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

      const totalExpenses = transactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

      const budgetGoals = budgets.reduce(
        (acc, budget) => ({ ...acc, [budget.category]: budget.amount }),
        {}
      );

      const result = await getFinancialOverviewAction({
        income: totalIncome,
        expenses: totalExpenses,
        budgetGoals,
      });

      if (result.error) {
        setError(result.error);
      } else {
        setOverview(result);
      }
      setLoading(false);
    }

    fetchOverview();
  }, [transactions, budgets]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <WandSparkles className="h-5 w-5 text-primary" />
          AI-Powered Financial Overview
        </CardTitle>
        <CardDescription>
          Your personalized financial health summary for this month.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {overview && !loading && (
          <p className="text-sm text-muted-foreground">{overview.summary}</p>
        )}
      </CardContent>
    </Card>
  );
}
