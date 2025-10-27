"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categories } from "@/app/data";
import { MainDashboard } from "./main-dashboard";
import { BudgetView } from "./budget-view";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import type { Transaction, Budget } from "@/app/types";
import { addTransaction, updateBudgets } from "@/app/services/firestore-service";
import { Skeleton } from "../ui/skeleton";

export function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [currentMonth] = useState(new Date().getMonth());
  const [currentYear] = useState(new Date().getFullYear());

  const transactionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
    return query(
      collection(firestore, `users/${user.uid}/transactions`),
      where("date", ">=", startOfMonth),
      where("date", "<=", endOfMonth),
      orderBy("date", "desc")
    );
  }, [firestore, user, currentMonth, currentYear]);

  const budgetsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, `users/${user.uid}/budgets`),
      where("month", "==", currentMonth + 1),
      where("year", "==", currentYear)
    );
  }, [firestore, user, currentMonth, currentYear]);

  const {
    data: transactions,
    isLoading: transactionsLoading,
    error: transactionsError,
  } = useCollection<Omit<Transaction, 'id'>>(transactionsQuery);

  const {
    data: budgets,
    isLoading: budgetsLoading,
    error: budgetsError,
  } = useCollection<Omit<Budget, 'id'>>(budgetsQuery);

  const handleAddTransaction = (
    transaction: Omit<Transaction, "id" | "date" | "userId">
  ) => {
    if (!user) return;
    addTransaction(firestore, user.uid, transaction);
  };

  const handleUpdateBudgets = (newBudgets: Omit<Budget, 'id' | 'userId' | 'month' | 'year'>[]) => {
    if (!user) return;
    updateBudgets(firestore, user.uid, newBudgets);
  };
  
  const convertedTransactions = (transactions || []).map(t => ({...t, date: t.date.toDate()}));
  
  if (transactionsLoading || budgetsLoading) {
      return <div className="p-8 space-y-4">
          <Skeleton className="h-10 w-[250px]" />
          <Skeleton className="h-6 w-[200px]" />
          <div className="flex items-center space-x-4 pt-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
              </div>
          </div>
      </div>
  }

  return (
    <Tabs defaultValue="dashboard">
      <div className="flex items-center">
        <TabsList>
          <TabsTrigger value="dashboard">Painel</TabsTrigger>
          <TabsTrigger value="budgets">Orçamentos</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="dashboard">
        <MainDashboard
          transactions={convertedTransactions}
          budgets={budgets || []}
          categories={categories}
          onAddTransaction={handleAddTransaction}
        />
      </TabsContent>
      <TabsContent value="budgets">
        <BudgetView
          budgets={budgets || []}
          categories={categories.filter((c) => c.type === "expense")}
          onUpdateBudgets={handleUpdateBudgets}
        />
      </TabsContent>
    </Tabs>
  );
}
