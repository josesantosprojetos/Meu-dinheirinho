"use client";

import { useState, useEffect, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categories } from "@/app/data";
import { MainDashboard } from "./main-dashboard";
import { BudgetView } from "./budget-view";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, orderBy, Timestamp } from "firebase/firestore";
import type { Transaction, TransactionFirestore, Budget } from "@/app/types";
import { addTransaction, updateBudgets, updateTransaction, deleteTransaction } from "@/app/services/firestore-service";
import { Skeleton } from "../ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { BarChart3 } from "lucide-react";
import { RecentTransactions } from "./recent-transactions";

interface DashboardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

type TransactionInput = Omit<Transaction, "id" | "date" | "userId" | 'status'>;

export function Dashboard({ activeTab, onTabChange }: DashboardProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [currentMonth] = useState(new Date().getMonth());
  const [currentYear] = useState(new Date().getFullYear());

  const [localTransactions, setLocalTransactions] = useState<Transaction[]>([]);
  const [localBudgets, setLocalBudgets] = useState<Budget[]>([]);


  // We will keep fetching from firestore to populate initial data if any.
  // But all new transactions will be handled locally while firebase is down.
  const transactionsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
    return query(
      collection(firestore, `users/${user.uid}/transactions`),
      where("date", ">=", startOfMonth),
      where("date", "<=", endOfMonth),
      orderBy("date", "desc")
    );
  }, [firestore, user, currentMonth, currentYear]);

  const allTransactionsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/transactions`),
      orderBy("date", "desc")
    );
  }, [firestore, user]);

  const budgetsQuery = useMemo(() => {
    if (!user || !firestore) return null;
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
    data: allTransactionsData,
    isLoading: allTransactionsLoading,
  } = useCollection<TransactionFirestore>(allTransactionsQuery);

  const {
    data: budgetsData,
    isLoading: budgetsLoading,
  } = useCollection<Budget>(budgetsQuery);

  useEffect(() => {
    const firestoreTransactions: Transaction[] = (transactionsData || []).map(t => ({
      ...t,
      id: t.id,
      date: t.date ? (t.date as Timestamp).toDate() : new Date(),
    }));
    setLocalTransactions(firestoreTransactions);
  }, [transactionsData]);

  useEffect(() => {
    setLocalBudgets(budgetsData || []);
  }, [budgetsData]);

  const handleSaveTransaction = (
    transaction: TransactionInput,
    id?: string,
  ) => {
    // --- Local State Update ---
    if (id) {
      // Edit existing transaction in local state
      setLocalTransactions(prev => prev.map(t =>
        t.id === id
          ? { ...t, ...transaction, date: t.date } // Keep original date on edit
          : t
      ));
    } else {
      // Add new transaction to local state
      const newTransaction: Transaction = {
        id: `local-${Date.now()}`, // temp local ID
        userId: user?.uid || 'local-user',
        status: 'active',
        date: new Date(), // Use current date for new local transactions
        ...transaction,
      };
      setLocalTransactions(prev => [newTransaction, ...prev]);
    }

    // --- Firestore Update (will fail silently if offline, but is ready for when it's back) ---
    if (!user || !firestore) return;
    if (id) {
        updateTransaction(firestore, user.uid, id, transaction);
    } else {
        addTransaction(firestore, user.uid, transaction);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    // --- Local State Update ---
    setLocalTransactions(prev => prev.map(t =>
      t.id === id ? { ...t, status: 'deleted' } : t
    ));

    // --- Firestore Update ---
    if (!user || !firestore) return;
    deleteTransaction(firestore, user.uid, id);
  };


  const handleUpdateBudgets = (newBudgets: Omit<Budget, 'id' | 'userId' | 'month' | 'year'>[]) => {
     // --- Local State Update ---
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();

    const updatedLocalBudgets = newBudgets.map(b => ({
        ...b,
        id: `local-${b.category}-${month}-${year}`, // create a stable local id
        userId: user?.uid || 'local-user',
        month,
        year,
    }));
    
    // This is a simple merge. A more complex logic could merge based on category.
    setLocalBudgets(updatedLocalBudgets);
    
    // --- Firestore Update (will fail silently if offline, but is ready for when it's back) ---
    if (!user || !firestore) return;
    updateBudgets(firestore, user.uid, newBudgets);
  };
  
  // Use a combined list for all transactions, prefer local ones if they exist
  const allTransactionsForReport = (allTransactionsData || []).map(t => ({
    ...t,
    id: t.id,
    date: t.date ? (t.date as Timestamp).toDate() : new Date(),
  }));

  const activeTransactions = localTransactions.filter(t => t.status === 'active');
  
  if (transactionsLoading || budgetsLoading || allTransactionsLoading) {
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
    <Tabs value={activeTab} onValueChange={onTabChange} className="space-y-4">
      <div className="flex items-center">
        <TabsList>
          <TabsTrigger value="dashboard">Painel</TabsTrigger>
          <TabsTrigger value="transactions">Transações</TabsTrigger>
          <TabsTrigger value="budgets">Orçamentos</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="dashboard">
        <MainDashboard
          transactions={activeTransactions}
          budgets={localBudgets}
          categories={categories}
          onSaveTransaction={handleSaveTransaction}
          onDeleteTransaction={handleDeleteTransaction}
        />
      </TabsContent>
      <TabsContent value="transactions">
        <RecentTransactions
            transactions={activeTransactions}
            categories={categories}
            onSaveTransaction={handleSaveTransaction}
            onDeleteTransaction={handleDeleteTransaction}
        />
      </TabsContent>
      <TabsContent value="budgets">
        <BudgetView
          budgets={localBudgets}
          categories={categories.filter((c) => c.type === "expense")}
          onUpdateBudgets={handleUpdateBudgets}
        />
      </TabsContent>
      <TabsContent value="reports">
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Histórico Completo
                </CardTitle>
                <CardDescription>
                  Visualize todo o seu histórico de transações, incluindo as ativas e as excluídas.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <RecentTransactions
                    transactions={allTransactionsForReport}
                    categories={categories}
                    onSaveTransaction={() => {}} // Not editable from here
                    onDeleteTransaction={() => {}} // Not deletable from here
                    showAll={true}
                />
            </CardContent>
         </Card>
      </TabsContent>
    </Tabs>
  );
}
