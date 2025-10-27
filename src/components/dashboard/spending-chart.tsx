"use client";

import * as React from "react";
import { Pie, PieChart, Cell } from "recharts";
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
        name: categoryInfo?.label || category,
        value: amount,
        fill: categoryInfo?.color || "hsl(var(--primary))",
        category: category,
      };
    }
  );

  const chartConfig = chartData.reduce((acc, data) => {
    acc[data.category] = {
      label: data.name,
      color: data.fill,
    };
    return acc;
  }, {} as ChartConfig);

  const totalExpenses = chartData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <Card className="flex flex-col lg:col-span-2 xl:col-span-1">
      <CardHeader>
        <CardTitle>Gastos por Categoria</CardTitle>
        <CardDescription>
          Uma análise detalhada de suas despesas para este mês.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        {chartData.length > 0 ? (
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[250px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent 
                    formatter={(value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value as number)}
                    hideLabel
                />}
              />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius="60%"
                strokeWidth={5}
                labelLine={false}
              >
                {chartData.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        ) : (
          <div className="flex h-[250px] w-full items-center justify-center">
            <p className="text-muted-foreground">Nenhuma despesa este mês.</p>
          </div>
        )}
      </CardContent>
      <CardContent className="mt-auto flex gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 font-medium leading-none">
            Total Gasto: {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalExpenses)}
          </div>
      </CardContent>
    </Card>
  );
}
