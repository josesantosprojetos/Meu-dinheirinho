
'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BarChart3 } from 'lucide-react';
import { RecentTransactions } from './recent-transactions';
import type { Category, Transaction, TransactionFirestore } from '@/app/types';
import { useCollection, useFirestore, useUser } from '@/firebase';
import { collection, orderBy, query, where, Timestamp } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';

interface HistoricalReportViewProps {
  categories: Category[];
}

const generateYearOptions = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let i = currentYear; i >= currentYear - 5; i--) {
    years.push(i);
  }
  return years;
};

const monthOptions = [
  { value: 0, label: 'Janeiro' },
  { value: 1, label: 'Fevereiro' },
  { value: 2, label: 'Março' },
  { value: 3, label: 'Abril' },
  { value: 4, label: 'Maio' },
  { value: 5, label: 'Junho' },
  { value: 6, label: 'Julho' },
  { value: 7, label: 'Agosto' },
  { value: 8, label: 'Setembro' },
  { value: 9, label: 'Outubro' },
  { value: 10, label: 'Novembro' },
  { value: 11, label: 'Dezembro' },
];

export function HistoricalReportView({ categories }: HistoricalReportViewProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const yearOptions = useMemo(() => generateYearOptions(), []);

  // While Firebase is down, we use local state for demonstration
  const [localHistoricalTransactions, setLocalHistoricalTransactions] = useState<Transaction[]>([]);

  const historicalTransactionsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    
    const startDate = new Date(selectedYear, selectedMonth, 1);
    const endDate = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
    
    return query(
        collection(firestore, `users/${user.uid}/transactions`),
        where("date", ">=", startDate),
        where("date", "<=", endDate),
        orderBy("date", "desc")
    );
  }, [user, firestore, selectedYear, selectedMonth]);

  const { data: historicalData, isLoading } = useCollection<TransactionFirestore>(historicalTransactionsQuery);

  useEffect(() => {
    const firestoreTransactions: Transaction[] = (historicalData || []).map(t => ({
      ...t,
      id: t.id,
      date: t.date ? (t.date as Timestamp).toDate() : new Date(),
    }));

    // This simulates fetching data for different periods while firebase is down
    if (!firestore && localHistoricalTransactions.length === 0) {
      const demoData = [
          {id: '1', amount: 120, category: 'groceries', date: new Date(2023, 9, 15), description: 'Compra de Outubro', paymentMethod: 'Cartão de Débito', status: 'active', type: 'expense', userId: 'demo'},
          {id: '2', amount: 50, category: 'transportation', date: new Date(2023, 9, 10), description: 'Gasolina Outubro', paymentMethod: 'Cartão de Crédito', status: 'active', type: 'expense', userId: 'demo'},
          {id: '3', amount: 5000, category: 'salary', date: new Date(2023, 9, 5), description: 'Salário Outubro', paymentMethod: 'Transferência Bancária', status: 'active', type: 'income', userId: 'demo'},
          {id: '4', amount: 85.50, category: 'groceries', date: new Date(), description: 'Compra do Mês', paymentMethod: 'Cartão de Débito', status: 'active', type: 'expense', userId: 'demo'},
      ];
      setLocalHistoricalTransactions(demoData);
    } else {
        setLocalHistoricalTransactions(firestoreTransactions);
    }
  }, [historicalData, firestore, localHistoricalTransactions.length]);

  const transactionsForPeriod = localHistoricalTransactions.filter(t => 
      t.date.getFullYear() === selectedYear && t.date.getMonth() === selectedMonth
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Histórico Completo
                </CardTitle>
                <CardDescription>
                    Visualize seu histórico de transações por período.
                </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Select
                    value={String(selectedMonth)}
                    onValueChange={(val) => setSelectedMonth(Number(val))}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Mês" />
                    </SelectTrigger>
                    <SelectContent>
                        {monthOptions.map((opt) => (
                            <SelectItem key={opt.value} value={String(opt.value)}>
                                {opt.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select
                    value={String(selectedYear)}
                    onValueChange={(val) => setSelectedYear(Number(val))}
                >
                    <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Ano" />
                    </SelectTrigger>
                    <SelectContent>
                        {yearOptions.map((year) => (
                            <SelectItem key={year} value={String(year)}>
                                {year}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        ) : (
            <RecentTransactions
                transactions={transactionsForPeriod}
                categories={categories}
                onSaveTransaction={() => {}}
                onDeleteTransaction={() => {}}
                showAll={true}
            />
        )}
      </CardContent>
    </Card>
  );
}
