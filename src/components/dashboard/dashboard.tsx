
"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categories } from "@/app/data";
import { MainDashboard } from "./main-dashboard";
import { BudgetView } from "./budget-view";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, orderBy, Timestamp } from "firebase/firestore";
import type { Transaction, TransactionFirestore, Budget } from "@/app/types";
import { addTransaction, updateBudgets, updateTransaction, deleteTransaction } from "@/app/services/firestore-service";
import { Skeleton } from "../ui/skeleton";
import { RecentTransactions } from "./recent-transactions";
import { HistoricalReportView } from "./historical-report-view";
import { ScrollArea, ScrollBar } from "../ui/scroll-area";

interface DashboardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

type TransactionInput = Omit<Transaction, "id" | "date" | "userId" | 'status' | 'previousState' | 'editedAt'>;

export function Dashboard({ activeTab, onTabChange }: DashboardProps) {
  const { user } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const [localTransactions, setLocalTransactions] = useState<Transaction[]>([]);
  const [localBudgets, setLocalBudgets] = useState<Budget[]>([]);
  const [localPreviousMonthBudgets, setLocalPreviousMonthBudgets] = useState<Budget[]>([]);


  // Query for current month transactions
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

  // Budgets query for the current month
  const budgetsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/budgets`),
      where("month", "==", currentMonth + 1),
      where("year", "==", currentYear)
    );
  }, [firestore, user, currentMonth, currentYear]);
  
  // Budgets query for the previous month
  const previousMonthBudgetsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    const previousMonthDate = new Date(currentYear, currentMonth, 1);
    previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);
    const previousMonth = previousMonthDate.getMonth() + 1;
    const previousMonthYear = previousMonthDate.getFullYear();

    return query(
        collection(firestore, `users/${user.uid}/budgets`),
        where("month", "==", previousMonth),
        where("year", "==", previousMonthYear)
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

  const {
    data: previousMonthBudgetsData,
    isLoading: previousMonthBudgetsLoading,
  } = useCollection<Budget>(previousMonthBudgetsQuery);

  // Set local state from Firestore data
  useEffect(() => {
    if (transactionsData) {
      const firestoreTransactions: Transaction[] = transactionsData.map(t => ({
        ...t,
        id: t.id,
        date: t.date ? (t.date as Timestamp).toDate() : new Date(),
      }));
      setLocalTransactions(firestoreTransactions);
    } else if (!transactionsLoading && user === null) {
      // Clear data when user logs out
      setLocalTransactions([]);
    }
  }, [transactionsData, transactionsLoading, user]);

  useEffect(() => {
    if (budgetsData) {
      setLocalBudgets(budgetsData);
    } else if (!budgetsLoading && user === null) {
      setLocalBudgets([]);
    }
  }, [budgetsData, budgetsLoading, user]);

  useEffect(() => {
    if (previousMonthBudgetsData) {
        setLocalPreviousMonthBudgets(previousMonthBudgetsData);
    } else if (!previousMonthBudgetsLoading && user === null) {
      setLocalPreviousMonthBudgets([]);
    }
  }, [previousMonthBudgetsData, previousMonthBudgetsLoading, user]);


  const checkUserAndRedirect = () => {
    if (!user) {
      router.push('/signup');
      return false;
    }
    return true;
  }

  const handleSaveTransaction = (
    transaction: TransactionInput,
    id?: string,
  ) => {
    if (!checkUserAndRedirect()) return;

    if (id) {
        const originalTransaction = localTransactions.find(t => t.id === id);
        if (!originalTransaction) return;

        const previousState = {
            amount: originalTransaction.amount,
            category: originalTransaction.category,
            description: originalTransaction.description,
            paymentMethod: originalTransaction.paymentMethod,
            type: originalTransaction.type,
            date: originalTransaction.date,
        };
        
        const updatedTransaction: Transaction = {
            ...originalTransaction,
            ...transaction,
            editedAt: new Date(),
            previousState: previousState,
        };

        setLocalTransactions(prev => prev.map(t =>
            t.id === id ? updatedTransaction : t
        ));
    } else {
      const newTransaction: Transaction = {
        id: `local-${Date.now()}`,
        userId: user.uid,
        status: 'active',
        date: new Date(), 
        ...transaction,
      };
      setLocalTransactions(prev => [newTransaction, ...prev]);
    }

    if (!user || !firestore) return;
    if (id) {
        updateTransaction(firestore, user.uid, id, transaction);
    } else {
        addTransaction(firestore, user.uid, transaction);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    if (!checkUserAndRedirect()) return;
    setLocalTransactions(prev => prev.map(t =>
      t.id === id ? { ...t, status: 'deleted' } : t
    ));

    if (!user || !firestore) return;
    deleteTransaction(firestore, user.uid, id);
  };


  const handleUpdateBudgets = (newBudgets: Omit<Budget, 'id' | 'userId' | 'month' | 'year'>[]) => {
    if (!checkUserAndRedirect()) return;

    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();

    const updatedLocalBudgets = newBudgets.map(b => ({
        ...b,
        id: `local-${b.category}-${month}-${year}`,
        userId: user.uid,
        month,
        year,
    }));
    
    setLocalBudgets(updatedLocalBudgets);
    
    if (!user || !firestore) return;
    updateBudgets(firestore, user.uid, newBudgets);
  };
  
  const activeTransactions = localTransactions.filter(t => t.status === 'active');
  
  if (user && (transactionsLoading || budgetsLoading || previousMonthBudgetsLoading)) {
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
         <ScrollArea className="w-full whitespace-nowrap">
            <TabsList>
              <TabsTrigger value="dashboard">Painel</TabsTrigger>
              <TabsTrigger value="transactions">Transações</TabsTrigger>
              <TabsTrigger value="budgets">Orçamentos</TabsTrigger>
              <TabsTrigger value="reports">Relatórios</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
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
            showAll
        />
      </TabsContent>
      <TabsContent value="budgets">
        <BudgetView
          budgets={localBudgets}
          previousMonthBudgets={localPreviousMonthBudgets}
          categories={categories.filter((c) => c.type === "expense")}
          onUpdateBudgets={handleUpdateBudgets}
        />
      </TabsContent>
      <TabsContent value="reports">
         <HistoricalReportView categories={categories} />
      </TabsContent>
    </Tabs>
  );
}
