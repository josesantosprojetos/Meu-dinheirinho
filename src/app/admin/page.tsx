'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, CreditCard, Activity } from 'lucide-react';
import { AdminUsersTable } from '@/components/admin/admin-users-table';

// Dados de exemplo que seriam buscados do Firestore no futuro
const mockStats = {
  totalUsers: 125,
  totalTransactions: 8432,
  totalVolume: 157890.45,
  activeUsers: 98,
};

const mockUsers = [
    { id: 'user-1', name: 'João Silva', email: 'joao.silva@example.com', signupDate: '2023-10-01', transactionCount: 58 },
    { id: 'user-2', name: 'Maria Oliveira', email: 'maria.o@example.com', signupDate: '2023-10-05', transactionCount: 72 },
    { id: 'user-3', name: 'Carlos Pereira', email: 'carlos.p@example.com', signupDate: '2023-10-12', transactionCount: 34 },
    { id: 'user-4', name: 'Ana Costa', email: 'ana.costa@example.com', signupDate: '2023-11-01', transactionCount: 102 },
    { id: 'user-5', name: 'Pedro Martins', email: 'pedro.m@example.com', signupDate: '2023-11-03', transactionCount: 21 },
];


export default function AdminDashboardPage() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount);
  };

  return (
    <div className="flex-1 space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">Usuários cadastrados na plataforma</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Volume Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(mockStats.totalVolume)}</div>
            <p className="text-xs text-muted-foreground">Soma de todas as transações</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Transações</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalTransactions.toLocaleString('pt-BR')}</div>
            <p className="text-xs text-muted-foreground">Transações registradas no total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuários Ativos (Mês)</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.activeUsers}</div>
            <p className="text-xs text-muted-foreground">Usuários que fizeram login este mês</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4">
        <AdminUsersTable users={mockUsers} />
      </div>
    </div>
  );
}
