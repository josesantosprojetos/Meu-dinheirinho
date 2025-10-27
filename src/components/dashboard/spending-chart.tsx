"use client";

import * as React from "react";
import { Pie, PieChart } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import type { Transaction, Category } from "@/app/types";

interface SpendingChartProps {
  transactions: Transaction[];
  categories: Category[];
}

export function SpendingChart({
  transactions,
  categories,
}: SpendingChartProps) {
  const expenseTransactions = transactions.filter((t) => t.type === "expense");

  const spendingByCategory = expenseTransactions.reduce((acc, transaction) => {
    const category = transaction.category;
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += transaction.amount;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(spendingByCategory).map(
    ([category, amount]) => {
      const categoryInfo = categories.find((c) => c.value === category);
      return {
        category,
        amount,
        label: categoryInfo?.label || category,
        fill: categoryInfo?.color || "hsl(var(--primary))",
      };
    }
  );

  const chartConfig = chartData.reduce((acc, data) => {
    acc[data.category] = {
      label: data.label,
      color: data.fill,
    };
    return acc;
  }, {} as ChartConfig);

  const totalSpending = chartData.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gastos por Categoria</CardTitle>
        <CardDescription>
          Uma análise detalhada de suas despesas para este mês.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[300px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={chartData}
                dataKey="amount"
                nameKey="category"
                innerRadius="50%"
                strokeWidth={5}
              >
              </Pie>
              <ChartLegend
                content={<ChartLegendContent nameKey="category" />}
                className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
              />
            </PieChart>
          </ChartContainer>
        ) : (
          <div className="flex h-[300px] w-full items-center justify-center">
            <p className="text-muted-foreground">Nenhum dado de despesa para este mês.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
