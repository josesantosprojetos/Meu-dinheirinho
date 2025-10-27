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
                content={<ChartTooltipContent 
                    formatter={(value, name, props) => 
                        `${props.payload.name}: ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value as number)}`
                    }
                    hideLabel 
                />}
              />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius="50%"
                strokeWidth={5}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <ChartLegend
                content={<ChartLegendContent nameKey="name" />}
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
