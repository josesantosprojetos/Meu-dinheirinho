"use client";

import * as React from "react";
import { Pie, PieChart, Cell, Tooltip as RechartsTooltip, Legend } from "recharts";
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
import { useMemo } from "react";

interface SpendingChartProps {
  transactions: Transaction[];
  categories: Category[];
}

export function SpendingChart({
  transactions,
  categories,
}: SpendingChartProps) {
  const expenseTransactions = transactions.filter((t) => t.type === "expense");

  const spendingByCategory = useMemo(() => {
    return expenseTransactions.reduce((acc, transaction) => {
      const category = transaction.category;
      if (!acc[category]) {
        acc[category] = 0;
      }
      acc[category] += transaction.amount;
      return acc;
    }, {} as Record<string, number>);
  }, [expenseTransactions]);


  const chartData = useMemo(() => {
    return Object.entries(spendingByCategory).map(
    ([category, amount]) => {
      const categoryInfo = categories.find((c) => c.value === category);
      return {
        name: categoryInfo?.label || category,
        value: amount,
        fill: categoryInfo?.color || "hsl(var(--primary))",
        category: category,
      };
    }
  ).sort((a, b) => b.value - a.value);
  }, [spendingByCategory, categories]);

  const chartConfig = useMemo(() => {
    return chartData.reduce((acc, data) => {
    acc[data.category] = {
      label: data.name,
      color: data.fill,
    };
    return acc;
  }, {} as ChartConfig);
  }, [chartData]);


  const totalExpenses = useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.value, 0);
  }, [chartData]);


  return (
    <>
      <CardHeader>
        <CardTitle>Gastos por Categoria</CardTitle>
        <CardDescription>
          Uma análise detalhada de suas despesas para este mês.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        {chartData.length > 0 ? (
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[250px] sm:max-h-[300px]"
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
                paddingAngle={chartData.length > 1 ? 2 : 0}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        ) : (
          <div className="flex h-[250px] sm:h-[300px] w-full items-center justify-center">
            <p className="text-muted-foreground">Nenhuma despesa este mês.</p>
          </div>
        )}
      </CardContent>
      <CardContent className="mt-auto flex flex-col gap-2 text-xs text-muted-foreground">
          <div className="flex items-center justify-between font-medium leading-none">
            <span>Total Gasto:</span>
            <span>{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalExpenses)}</span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {chartData.slice(0, 5).map(item => (
                <div key={item.name} className="flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full" style={{backgroundColor: item.fill}}/>
                    <span>{item.name}</span>
                </div>
            ))}
          </div>
      </CardContent>
    </>
  );
}
