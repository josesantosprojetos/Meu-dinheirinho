"use server";

import {
  financialHealthOverview,
  type FinancialHealthOverviewInput,
} from "@/ai/flows/financial-health-overview";
import {
  processTransaction,
  type ProcessTransactionInput,
} from "@/ai/flows/process-transaction-flow";
import { updateBudgets } from "./services/firestore-service";
import type { Budget } from "./types";
import { getFirestore, initializeFirebase } from "@/firebase";

export async function getFinancialOverviewAction(
  input: FinancialHealthOverviewInput
) {
  try {
    const result = await financialHealthOverview(input);
    return result;
  } catch (error) {
    console.error("Error fetching financial overview:", error);
    return { error: "Falha ao gerar o resumo financeiro. Por favor, tente novamente mais tarde." };
  }
}

export async function processTransactionAction(input: ProcessTransactionInput) {
    try {
        const result = await processTransaction(input);
        return result;
    } catch (error) {
        console.error("Error processing transaction with AI:", error);
        return { error: "Ocorreu um erro ao processar sua solicitação. Tente novamente." };
    }
}

export async function updateBudgetsAction(userId: string, budgets: Omit<Budget, 'id' | 'userId' | 'month' | 'year'>[]) {
    try {
        // This is a server action, so we need to initialize Firebase here
        const { firestore } = initializeFirebase();
        await updateBudgets(firestore, userId, budgets);
        return { success: true };
    } catch (error) {
        console.error("Error updating budgets with AI:", error);
        return { error: "Ocorreu um erro ao atualizar seus orçamentos. Tente novamente." };
    }
}
