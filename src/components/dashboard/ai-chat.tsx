"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { WandSparkles, Bot, User, CornerDownLeft } from "lucide-react";
import { processTransactionAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import type { Category, Transaction, Budget } from "@/app/types";
import { useUser } from "@/firebase";

interface AiChatProps {
  categories: Category[];
  onAddTransaction: (
    transaction: Omit<Transaction, "id" | "date" | "userId" | "status">
  ) => void;
  onUpdateBudgets: (
    budgets: Omit<Budget, "id" | "userId" | "month" | "year">[]
  ) => void;
  isActive: boolean;
}

interface Message {
  sender: "user" | "bot";
  text: string;
}

export function AiChat({
  categories,
  onAddTransaction,
  onUpdateBudgets,
  isActive,
}: AiChatProps) {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: 'Olá! Posso registrar uma transação ou definir um orçamento. Tente dizer "Adicionar despesa de R$50 em supermercado" ou "Definir orçamento de R$500 para lazer".',
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = useCallback(
    async (text: string, currentMessages: Message[]) => {
      if (!text.trim() || isProcessing || !user) return;

      const userMessage: Message = { sender: "user", text };
      const newMessages = [...currentMessages, userMessage];
      setMessages(newMessages);
      setInputValue("");
      setIsProcessing(true);

      try {
        const serializableCategories = categories.map(
          ({ value, label, type }) => ({
            value,
            label,
            type,
          })
        );

        const result = await processTransactionAction({
          history: newMessages.map(m => ({...m, sender: m.sender === 'user' ? 'user' : 'bot'})),
          categories: serializableCategories,
        });

        if (result.error) {
          // This path handles errors from the server action itself
          throw new Error(result.error);
        }

        const botResponses: Message[] = [];

        if (result.isComplete) {
          if (result.intent === "createTransaction" && result.transaction) {
            const { type, amount, category, description, paymentMethod } = result.transaction;
            const categoryInfo = categories.find((c) => c.value === category);
            if (type && amount && category && description && paymentMethod && categoryInfo) {
              const completeTransaction = { type, amount, category, description, paymentMethod };
              onAddTransaction(completeTransaction);
              botResponses.push({
                sender: "bot",
                text: `Ok! Adicionei uma ${
                  type === "income" ? "receita" : "despesa"
                } de ${new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(amount)} na categoria ${categoryInfo.label}.`,
              });
              toast({
                title: "Transação Adicionada com IA",
                description: `${description} foi registrada com sucesso.`,
              });
            } else {
               botResponses.push({ sender: "bot", text: "A IA retornou uma transação incompleta. Por favor, tente novamente." });
            }
          } else if (result.intent === "setBudget" && result.budget) {
            const { category, amount } = result.budget;
            const categoryInfo = categories.find((c) => c.value === category);
            if (category && amount && categoryInfo) {
                // Correctly call the onUpdateBudgets function passed via props
                onUpdateBudgets([{ category, amount }]);
                botResponses.push({
                    sender: "bot",
                    text: `Entendido! Defini o orçamento para ${
                    categoryInfo.label
                    } em ${new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                    }).format(amount)}.`,
                });
                toast({
                    title: "Orçamento Definido com IA",
                    description: `O orçamento para ${categoryInfo.label} foi salvo.`,
                });
            } else {
              botResponses.push({ sender: "bot", text: "A IA retornou um orçamento incompleto. Por favor, tente novamente." });
            }
          }
        } else if (result.followUpQuestion) {
          botResponses.push({ sender: "bot", text: result.followUpQuestion });
        } else {
          // Fallback if AI returns an unexpected state
          botResponses.push({
            sender: "bot",
            text: `Não entendi. Você pode tentar de novo? Por exemplo: "Gastei R$ 50 no mercado".`,
          });
        }

        setMessages((prev) => [...prev, ...botResponses]);
      } catch (error) {
        console.error("Error in handleSendMessage:", error);
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Ocorreu um erro desconhecido.";
        const botMessage: Message = {
          sender: "bot",
          text: `Desculpe, não consegui processar sua solicitação. ${errorMessage}`,
        };
        setMessages((prev) => [...prev, botMessage]);
      } finally {
        setIsProcessing(false);
      }
    },
    [categories, isProcessing, onAddTransaction, onUpdateBudgets, toast, user]
  );

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  // Effect to focus the input
  useEffect(() => {
    if (isActive && !isProcessing && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isActive, isProcessing, messages]);

  return (
    <Card className="h-[60vh] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <WandSparkles className="h-5 w-5 text-primary" />
          Adicionar com IA
        </CardTitle>
        <CardDescription>
          Use linguagem natural para adicionar transações ou definir orçamentos.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div
          ref={scrollAreaRef}
          className="flex-1 space-y-4 overflow-y-auto pr-4"
        >
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                message.sender === "user" ? "justify-end" : ""
              }`}
            >
              {message.sender === "bot" && (
                <div className="p-2 bg-muted rounded-full">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
              )}
              <div
                className={`rounded-lg px-4 py-2 max-w-[80%] ${
                  message.sender === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                <p className="text-sm">{message.text}</p>
              </div>
              {message.sender === "user" && (
                <div className="p-2 bg-muted rounded-full">
                  <User className="h-5 w-5 text-foreground" />
                </div>
              )}
            </div>
          ))}
          {isProcessing && (
            <div className="flex items-start gap-3">
              <div className="p-2 bg-muted rounded-full">
                <Bot className="h-5 w-5 text-primary animate-pulse" />
              </div>
              <div className="rounded-lg px-4 py-2 bg-muted">
                <p className="text-sm animate-pulse">Pensando...</p>
              </div>
            </div>
          )}
        </div>
        <div className="relative">
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSendMessage(inputValue, messages);
              }
            }}
            placeholder="Ex: Definir orçamento de R$500 para lazer"
            className="pr-12"
            disabled={isProcessing}
          />
          <Button
            type="submit"
            size="icon"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 h-7 w-7"
            onClick={() => handleSendMessage(inputValue, messages)}
            disabled={isProcessing || !inputValue.trim()}
          >
            <CornerDownLeft className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
