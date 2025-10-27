import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Transaction, Category } from "@/app/types";
import { AddTransactionDialog } from "./add-transaction-dialog";
import { Button } from "../ui/button";
import { QrCodeScannerDialog } from "./qr-code-scanner-dialog";

interface RecentTransactionsProps {
  transactions: Transaction[];
  categories: Category[];
  onAddTransaction: (transaction: Omit<Transaction, "id" | "date" | "userId">) => void;
}

export function RecentTransactions({
  transactions,
  categories,
  onAddTransaction,
}: RecentTransactionsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount);
  };

  const getCategory = (value: string) => {
    return categories.find((c) => c.value === value);
  };

  return (
    <Card className="col-span-full">
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
          <CardTitle>Transações Recentes</CardTitle>
          <CardDescription>
            Suas últimas movimentações financeiras deste mês.
          </CardDescription>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <QrCodeScannerDialog categories={categories} onAddTransaction={onAddTransaction} />
          <AddTransactionDialog
            categories={categories}
            onAddTransaction={onAddTransaction}
          >
            <Button size="sm" className="h-8 gap-1">
              Adicionar
            </Button>
          </AddTransactionDialog>
        </div>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            Nenhuma transação registrada este mês.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead className="hidden sm:table-cell">Categoria</TableHead>
                <TableHead className="hidden md:table-cell">Data</TableHead>
                <TableHead className="text-right">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => {
                const category = getCategory(transaction.category);
                return (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <div className="font-medium">{transaction.description}</div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {category && <Badge variant="outline">{category.label}</Badge>}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {new Date(transaction.date).toLocaleDateString("pt-BR")}
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        transaction.type === "income"
                          ? "text-green-500"
                          : ""
                      }`}
                    >
                      {transaction.type === "expense" && "-"}
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
