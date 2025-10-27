"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Budget, Category } from "@/app/types";
import { useToast } from "@/hooks/use-toast";

interface BudgetViewProps {
  budgets: Budget[];
  categories: Category[];
  onUpdateBudgets: (budgets: Budget[]) => void;
}

export function BudgetView({
  budgets,
  categories,
  onUpdateBudgets,
}: BudgetViewProps) {
  const [localBudgets, setLocalBudgets] = useState<Record<string, number>>(() =>
    budgets.reduce((acc, b) => ({ ...acc, [b.category]: b.amount }), {})
  );

  const { toast } = useToast();

  const handleBudgetChange = (category: string, amount: string) => {
    const numAmount = parseFloat(amount) || 0;
    setLocalBudgets((prev) => ({ ...prev, [category]: numAmount }));
  };

  const handleSaveChanges = () => {
    const newBudgets: Budget[] = Object.entries(localBudgets).map(
      ([category, amount]) => ({ category, amount })
    );
    onUpdateBudgets(newBudgets);
    toast({
        title: "Orçamentos Atualizados",
        description: "Suas novas metas de orçamento foram salvas.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Defina Seus Orçamentos</CardTitle>
            <CardDescription>
              Defina suas metas de gastos mensais para cada categoria.
            </CardDescription>
          </div>
          <Button onClick={handleSaveChanges}>Salvar Alterações</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <div key={category.value} className="flex items-center gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="p-2 bg-muted rounded-md">
                   <category.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <span className="font-medium">{category.label}</span>
              </div>
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                <Input
                  type="number"
                  placeholder="0"
                  value={localBudgets[category.value] || ""}
                  onChange={(e) =>
                    handleBudgetChange(category.value, e.target.value)
                  }
                  className="pl-8"
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
