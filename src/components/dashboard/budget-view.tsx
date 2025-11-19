
"use client";

import { useState, useEffect, useMemo } from "react";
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
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";

interface BudgetViewProps {
  budgets: Budget[];
  previousMonthBudgets: Budget[];
  categories: Category[];
  onUpdateBudgets: (budgets: Omit<Budget, 'id' | 'userId' | 'month' | 'year'>[]) => void;
}

export function BudgetView({
  budgets,
  previousMonthBudgets,
  categories,
  onUpdateBudgets,
}: BudgetViewProps) {
  const [localBudgets, setLocalBudgets] = useState<Record<string, number>>({});
  const { toast } = useToast();
  const { user } = useUser();
  const router = useRouter();


  useEffect(() => {
    // Se existem orçamentos para o mês atual, use-os.
    if (budgets.length > 0) {
        const budgetMap = budgets.reduce((acc, b) => {
            acc[b.category] = b.amount;
            return acc;
        }, {} as Record<string, number>);
        setLocalBudgets(budgetMap);
    } 
    // Senão, use os orçamentos do mês anterior como base.
    else if (previousMonthBudgets.length > 0) {
        const previousBudgetMap = previousMonthBudgets.reduce((acc, b) => {
            acc[b.category] = b.amount;
            return acc;
        }, {} as Record<string, number>);
        setLocalBudgets(previousBudgetMap);
    }
    // Se não houver nenhum, começa zerado.
    else {
        setLocalBudgets({});
    }
  }, [budgets, previousMonthBudgets]);

  const sortedCategories = useMemo(() => {
    return [...categories].sort((a, b) => {
      const budgetA = localBudgets[a.value] || 0;
      const budgetB = localBudgets[b.value] || 0;

      if (budgetA > 0 && budgetB <= 0) {
        return -1; // A (preenchido) vem antes de B (vazio)
      }
      if (budgetA <= 0 && budgetB > 0) {
        return 1; // B (preenchido) vem antes de A (vazio)
      }
      return a.label.localeCompare(b.label); // Mantém a ordem alfabética para grupos iguais
    });
  }, [categories, localBudgets]);


  const handleBudgetChange = (category: string, amount: string) => {
    const numAmount = parseFloat(amount) || 0;
    setLocalBudgets((prev) => ({ ...prev, [category]: numAmount }));
  };

  const handleSaveChanges = () => {
    if (!user) {
      router.push('/signup');
      return;
    }
    const newBudgets = categories.map(
      (cat) => ({
        category: cat.value,
        amount: localBudgets[cat.value] || 0,
      })
    ).filter(b => b.amount > 0); // Salva apenas orçamentos com valor maior que zero

    onUpdateBudgets(newBudgets);
    toast({
        title: "Orçamentos Atualizados",
        description: "Suas novas metas de orçamento foram salvas.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>Defina Seus Orçamentos</CardTitle>
            <CardDescription>
              {user 
                ? "Defina suas metas de gastos mensais. Se nenhum valor for definido para este mês, os valores do mês anterior serão usados como base."
                : "Defina metas de gastos mensais para cada categoria. Crie uma conta para salvar seus orçamentos."
              }
            </CardDescription>
          </div>
          <Button onClick={handleSaveChanges}>Salvar Alterações</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedCategories.map((category) => (
            <div key={category.value} className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="p-2 bg-muted rounded-md">
                   <category.icon className="h-5 w-5" style={{ color: category.color }} />
                </div>
                <span className="font-medium">{category.label}</span>
              </div>
              <div className="relative w-full sm:w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                <Input
                  type="number"
                  placeholder="0"
                  value={localBudgets[category.value] || ""}
                  onChange={(e) =>
                    handleBudgetChange(category.value, e.target.value)
                  }
                  className="pl-8"
                  disabled={!user}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
