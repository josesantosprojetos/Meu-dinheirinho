"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categories } from "@/app/data";
import { MainDashboard } from "./main-dashboard";
import { BudgetView } from "./budget-view";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, Timestamp } from "firebase/firestore";
import type { Transaction, TransactionFirestore, Budget } from "@/app/types";
import { addTransaction, updateBudgets } from "@/app/services/firestore-service";
import { Skeleton } from "../ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { BarChart3, WandSparkles } from "lucide-react";
import { AiChat } from "./ai-chat";
import { RecentTransactions } from "./recent-transactions";

interface DashboardProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Dashboard({ activeTab, setActiveTab }: DashboardProps) {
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
    data: transactionsData,
    isLoading: transactionsLoading,
  } = useCollection<TransactionFirestore>(transactionsQuery);

  const {
    data: budgetsData,
    isLoading: budgetsLoading,
  } = useCollection<Budget>(budgetsQuery);
  
  const budgets: Budget[] = budgetsData || [];


  const handleAddTransaction = (
    transaction: Omit<Transaction, "id" | "date" | "userId">
  ) => {
    if (!user || !firestore) return;
    addTransaction(firestore, user.uid, transaction);
  };

  const handleUpdateBudgets = (newBudgets: Omit<Budget, 'id' | 'userId' | 'month' | 'year'>[]) => {
    if (!user || !firestore) return;
    updateBudgets(firestore, user.uid, newBudgets);
  };
  
  // Convert Firestore Timestamps to JS Date objects for UI components
  const transactions: Transaction[] = (transactionsData || []).map(t => ({
    ...t,
    id: t.id,
    date: (t.date as Timestamp).toDate(),
  }));
  
  if (transactionsLoading || budgetsLoading) {
      return (
        <div className="space-y-8">
            <div className="flex items-center">
                <Skeleton className="h-10 w-48" />
            </div>
            <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <div className="col-span-4">
                      <Skeleton className="h-[350px]" />
                    </div>
                    <div className="col-span-3">
                      <Skeleton className="h-[350px]" />
                    </div>
                </div>
                <div>
                    <Skeleton className="h-96" />
                </div>
            </div>
        </div>
      );
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
      <div className="flex items-center">
        <TabsList>
          <TabsTrigger value="dashboard">Painel</TabsTrigger>
          <TabsTrigger value="transactions">Transações</TabsTrigger>
          <TabsTrigger value="budgets">Orçamentos</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
          <TabsTrigger value="ai">
            <WandSparkles className="mr-2 h-4 w-4" />
            IA
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="dashboard">
        <MainDashboard
          transactions={transactions}
          budgets={budgets}
          categories={categories}
          onAddTransaction={handleAddTransaction}
        />
      </TabsContent>
      <TabsContent value="transactions">
        <RecentTransactions
            transactions={transactions}
            categories={categories}
            onAddTransaction={handleAddTransaction}
        />
      </TabsContent>
      <TabsContent value="budgets">
        <BudgetView
          budgets={budgets}
          categories={categories.filter((c) => c.type === "expense")}
          onUpdateBudgets={handleUpdateBudgets}
        />
      </TabsContent>
       <TabsContent value="ai">
          <AiChat 
            categories={categories} 
            onAddTransaction={handleAddTransaction}
            onUpdateBudgets={handleUpdateBudgets}
            isActive={activeTab === 'ai'}
          />
        </TabsContent>
      <TabsContent value="reports">
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Relatórios
                </CardTitle>
                <CardDescription>
                  Visualize suas finanças com gráficos e análises detalhadas.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Funcionalidade em desenvolvimento.</p>
                    <p className="text-sm text-muted-foreground/80">Volte em breve para ver insights sobre suas finanças!</p>
                </div>
            </CardContent>
         </Card>
      </TabsContent>
    </Tabs>
  );
}
