
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Category, Transaction } from "@/app/types";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";

const expensePaymentMethods = [
  "Pix",
  "Cartão de Crédito",
  "Cartão de Débito",
  "Dinheiro",
  "Boleto",
  "Transferência Bancária",
  "Nu Pay",
  "Criptomoedas",
];

const incomePaymentMethods = [
  "Pix",
  "Dinheiro",
  "Transferência Bancária",
  "Bolsa Família",
  "Link de Pagamento",
];


const formSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive("O valor deve ser positivo"),
  category: z.string().min(1, "A categoria é obrigatória"),
  description: z.string().min(1, "A descrição é obrigatória"),
  paymentMethod: z.string().min(1, "O método de pagamento é obrigatório"),
});

type FormValues = z.infer<typeof formSchema>;
type TransactionInput = Omit<Transaction, "id" | "date" | "userId" | "status">;

interface AddTransactionDialogProps {
  children?: React.ReactNode;
  categories: Category[];
  onSaveTransaction: (transaction: TransactionInput, id?: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialValues?: Partial<FormValues>;
  transactionToEdit?: Transaction;
}

export function AddTransactionDialog({
  children,
  categories,
  onSaveTransaction,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  initialValues,
  transactionToEdit,
}: AddTransactionDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = setControlledOpen ?? setInternalOpen;
  
  const [transactionType, setTransactionType] = useState<"income" | "expense">(
    initialValues?.type || transactionToEdit?.type || "expense"
  );
  const { toast } = useToast();
  const { user } = useUser();
  const router = useRouter();


  const isEditMode = !!transactionToEdit;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "expense",
      amount: undefined,
      category: "",
      description: "",
      paymentMethod: "",
    },
  });

  useEffect(() => {
    if (open) { // Apenas reseta o formulário quando o diálogo é aberto
        if (!user && !isEditMode) {
            router.push('/signup');
            return;
        }

        const valuesToSet = transactionToEdit || initialValues;
        if (valuesToSet) {
        form.reset({
            type: valuesToSet.type || "expense",
            amount: valuesToSet.amount || undefined,
            category: valuesToSet.category || "",
            description: valuesToSet.description || "",
            paymentMethod: valuesToSet.paymentMethod || "",
        });
        setTransactionType(valuesToSet.type || 'expense');
        } else {
            // Reset to default for new transaction
            form.reset({
                type: "expense",
                amount: undefined,
                category: "",
                description: "",
                paymentMethod: "",
            });
            setTransactionType("expense");
        }
    }
  }, [initialValues, transactionToEdit, form, open, user, router, isEditMode]);


  const filteredCategories = categories.filter(c => c.type === transactionType);
  const paymentMethods = transactionType === 'income' ? incomePaymentMethods : expensePaymentMethods;

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        router.push('/signup');
        return;
    }
    onSaveTransaction(values, transactionToEdit?.id);
    const formattedAmount = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(values.amount);
    toast({
        title: isEditMode ? "Transação Atualizada" : "Transação Adicionada",
        description: `Sua ${values.type === 'income' ? 'receita' : 'despesa'} de ${formattedAmount} foi ${isEditMode ? 'atualizada' : 'registrada'}.`,
    });
    setOpen(false);
  }
  
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen && !user) {
        router.push('/signup');
        return;
    }
    setOpen(isOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Editar Transação" : "Adicionar Transação"}</DialogTitle>
          <DialogDescription>
            {isEditMode ? "Altere os detalhes da sua transação." : "Adicione uma nova receita ou despesa aos seus registros."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Tipo de Transação</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value: "income" | "expense") => {
                        field.onChange(value);
                        setTransactionType(value);
                        form.setValue("category", "");
                        form.setValue("paymentMethod", "");
                      }}
                      defaultValue={field.value}
                      className="flex space-x-4"
                      value={transactionType}
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="expense" className="data-[state=checked]:border-destructive data-[state=checked]:text-destructive" />
                        </FormControl>
                        <FormLabel className={cn("font-normal", transactionType === 'expense' && 'text-destructive')}>Despesa</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="income" className="data-[state=checked]:border-green-500 data-[state=checked]:text-green-500" />
                        </FormControl>
                        <FormLabel className={cn("font-normal", transactionType === 'income' && 'text-green-500')}>Receita</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="0,00" 
                      {...field} 
                      value={field.value === 0 ? '' : field.value} // Mostra vazio se for 0
                      onChange={(e) => field.onChange(e.target.valueAsNumber || 0)} // Garante que o valor seja numérico
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    key={transactionType}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent position="popper">
                      {filteredCategories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{transactionType === 'income' ? 'Recebido via' : 'Pago via'}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    key={`payment-${transactionType}`}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o método" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent position="popper">
                      {paymentMethods.map((method) => (
                        <SelectItem key={method} value={method}>
                          {method}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Input placeholder="EX.: Compra online" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">{isEditMode ? "Salvar Alterações" : "Adicionar Transação"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
