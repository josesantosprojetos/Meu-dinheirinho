"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  initialTransactions,
  initialBudgets,
  categories,
} from "@/app/data";
import type { Transaction, Budget } from "@/app/types";
import { MainDashboard } from "./main-dashboard";
import { BudgetView } from "./budget-view";

export function Dashboard() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);
  const [budgets, setBudgets] = useState<Budget[]>(initialBudgets);

  const addTransaction = (transaction: Omit<Transaction, "id" | "date">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: (transactions.length + 1).toString(),
      date: new Date(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
  };

  const updateBudgets = (newBudgets: Budget[]) => {
    setBudgets(newBudgets);
  };

  return (
    <Tabs defaultValue="dashboard">
      <div className="flex items-center">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="dashboard">
        <MainDashboard
          transactions={transactions}
          budgets={budgets}
          categories={categories}
          onAddTransaction={addTransaction}
        />
      </TabsContent>
      <TabsContent value="budgets">
        <BudgetView
          budgets={budgets}
          categories={categories.filter((c) => c.type === "expense")}
          onUpdateBudgets={updateBudgets}
        />
      </TabsContent>
    </Tabs>
  );
}
