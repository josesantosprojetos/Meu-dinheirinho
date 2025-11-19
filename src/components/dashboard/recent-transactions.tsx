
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
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { MoreHorizontal, CreditCard, Pencil, PlusCircle } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { ScrollArea, ScrollBar } from "../ui/scroll-area";


type TransactionInput = Omit<Transaction, "id" | "date" | "userId" | "status" | 'previousState' | 'editedAt'>;

interface RecentTransactionsProps {
  transactions: Transaction[];
  categories: Category[];
  onSaveTransaction: (transaction: TransactionInput, id?: string) => void;
  onDeleteTransaction: (id: string) => void;
  showAll?: boolean; // To show all transactions including deleted ones in reports
  isReadOnly?: boolean; // To disable actions in report view
}

export function RecentTransactions({
  transactions,
  categories,
  onSaveTransaction,
  onDeleteTransaction,
  showAll = false,
  isReadOnly = false,
}: RecentTransactionsProps) {
  const { user } = useUser();
  const router = useRouter();
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | undefined>(undefined);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const { toast } = useToast();

  const handleAction = (callback: () => void) => {
    if (!user) {
      router.push('/signup');
    } else {
      callback();
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount);
  };

  const getCategory = (value: string) => {
    return categories.find((c) => c.value === value);
  };

  const handleEdit = (transaction: Transaction) => {
    handleAction(() => {
      setTransactionToEdit(transaction);
      setIsEditModalOpen(true);
    });
  };

  const handleDeleteRequest = (id: string) => {
    handleAction(() => {
      setTransactionToDelete(id);
      setDeleteAlertOpen(true);
    });
  };

  const confirmDelete = () => {
    if (transactionToDelete) {
        onDeleteTransaction(transactionToDelete);
        toast({
            title: "Transação Excluída",
            description: "A transação foi marcada como excluída.",
        });
    }
    setDeleteAlertOpen(false);
    setTransactionToDelete(null);
  };

  const onSave = (transaction: TransactionInput, id?: string) => {
    onSaveTransaction(transaction, id);
    setIsEditModalOpen(false);
    setTransactionToEdit(undefined);
  }

  const filteredTransactions = showAll ? transactions : transactions.filter(t => t.status === 'active');

  return (
    <TooltipProvider>
      <Card className="col-span-full">
        <CardHeader className="flex flex-col md:flex-row md:items-center">
          <div className="grid gap-2 flex-1">
            <CardTitle>{showAll ? 'Histórico de Transações' : 'Transações Recentes'}</CardTitle>
            <CardDescription>
              {showAll ? "Histórico completo de todas as movimentações." : "Suas últimas movimentações financeiras deste mês."}
            </CardDescription>
          </div>
          {!isReadOnly && (
            <div className="ml-auto flex items-center gap-2 mt-4 md:mt-0">
              <QrCodeScannerDialog categories={categories} onAddTransaction={(t) => onSaveTransaction(t, undefined)} />
              <Button size="sm" className="h-8 gap-1" onClick={() => handleAction(() => setIsAddModalOpen(true))}>
                 <PlusCircle className="h-4 w-4" />
                 <span className="hidden sm:inline">Adicionar</span>
              </Button>
              <AddTransactionDialog
                categories={categories}
                onSaveTransaction={onSave}
                open={isAddModalOpen}
                onOpenChange={setIsAddModalOpen}
              />
            </div>
          )}
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              {user ? "Nenhuma transação registrada para este período." : "Crie uma conta para começar a registrar suas transações."}
            </div>
          ) : (
            <ScrollArea>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[150px]">Descrição</TableHead>
                    <TableHead className="hidden sm:table-cell min-w-[120px]">Categoria</TableHead>
                    {showAll && <TableHead className="hidden md:table-cell">Status</TableHead>}
                    <TableHead className="hidden md:table-cell min-w-[150px]">Data</TableHead>
                    <TableHead className="text-right min-w-[100px]">Valor</TableHead>
                    {!isReadOnly && user && <TableHead className="w-[50px] text-right">Ações</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => {
                    const category = getCategory(transaction.category);
                    return (
                      <TableRow key={transaction.id} className={transaction.status === 'deleted' ? 'opacity-50' : ''}>
                        <TableCell>
                          <div className="font-medium">{transaction.description}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1 md:hidden">
                              {category && (
                                  <Badge variant="outline" className="whitespace-nowrap flex items-center gap-1.5">
                                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: category.color }} />
                                      {category.label}
                                  </Badge>
                              )}
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <CreditCard className="h-3 w-3" />
                              {transaction.paymentMethod}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {category && (
                              <Badge variant="outline" className="flex items-center gap-1.5 w-fit">
                                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: category.color }} />
                                  {category.label}
                              </Badge>
                          )}
                        </TableCell>
                         {showAll && (
                          <TableCell className="hidden md:table-cell">
                            {transaction.status === 'deleted' ? (
                              <Badge variant="destructive">Apagado</Badge>
                            ) : (
                              <Badge variant="secondary">Ativo</Badge>
                            )}
                          </TableCell>
                        )}
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-2">
                              <span>
                                  {new Date(transaction.date).toLocaleString("pt-BR", {
                                  dateStyle: "short",
                                  timeStyle: "short",
                                  })}
                              </span>
                              {transaction.editedAt && (
                                  <Tooltip>
                                      <TooltipTrigger>
                                          <Pencil className="h-3 w-3 text-muted-foreground" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                          <p>Editado em {new Date(transaction.editedAt).toLocaleDateString('pt-BR')}</p>
                                          {transaction.previousState && (
                                              <p>Valor anterior: {formatCurrency(transaction.previousState.amount)}</p>
                                          )}
                                      </TooltipContent>
                                  </Tooltip>
                              )}
                          </div>
                        </TableCell>
                        <TableCell
                          className={`text-right font-medium ${
                            transaction.type === 'income'
                              ? 'text-green-500'
                              : 'text-destructive'
                          }`}
                        >
                          {transaction.type === 'expense' &&
                            transaction.status === 'active' &&
                            '-'}
                          {formatCurrency(transaction.amount)}
                        </TableCell>
                        {!isReadOnly && user && (
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Abrir menu</span>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(transaction)}>
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteRequest(transaction.id)}>
                                  Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          )}
        </CardContent>
      </Card>
      
      {/* Edit Dialog */}
      <AddTransactionDialog
        categories={categories}
        onSaveTransaction={onSave}
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        transactionToEdit={transactionToEdit}
      />

      {/* Delete Confirmation Dialog */}
       <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta ação marcará a transação como excluída. Ela ainda aparecerá nos relatórios, mas não será contabilizada nos totais. Você não poderá desfazer esta ação.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={confirmDelete}>Confirmar</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </TooltipProvider>
  );
}
