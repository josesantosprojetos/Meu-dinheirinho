'use server';
/**
 * @fileOverview An AI flow to process natural language into a structured transaction.
 *
 * - processTransaction - A function that handles the transaction parsing.
 * - ProcessTransactionInput - The input type for the processTransaction function.
 * - ProcessTransactionOutput - The return type for the processTransaction function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProcessTransactionInputSchema = z.object({
  text: z.string().describe('The user\'s natural language input about the transaction.'),
  categories: z.array(z.object({ value: z.string(), label: z.string(), type: z.string() })).describe('The available categories for income and expenses.'),
});
export type ProcessTransactionInput = z.infer<typeof ProcessTransactionInputSchema>;

const TransactionSchema = z.object({
    type: z.enum(['income', 'expense']).describe('The type of the transaction.'),
    amount: z.number().describe('The amount of the transaction.'),
    category: z.string().describe('The category of the transaction. Must be one of the provided category values.'),
    description: z.string().describe('The description of the transaction.'),
});

const ProcessTransactionOutputSchema = z.object({
  isComplete: z.boolean().describe('Whether the transaction has all the necessary information to be saved.'),
  transaction: TransactionSchema.partial().describe('The transaction data, which may be partial if isComplete is false.'),
  followUpQuestion: z.string().optional().describe('A question to ask the user to get the missing information.'),
});
export type ProcessTransactionOutput = z.infer<typeof ProcessTransactionOutputSchema>;

export async function processTransaction(input: ProcessTransactionInput): Promise<ProcessTransactionOutput> {
  return processTransactionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processTransactionPrompt',
  input: { schema: ProcessTransactionInputSchema },
  output: { schema: ProcessTransactionOutputSchema },
  prompt: `You are an intelligent financial assistant for the "Meu Dinheirinho" app. Your task is to process a user's text input to create a financial transaction.

User input: "{{text}}"

Available categories:
{{#each categories}}
- {{label}} (value: {{value}}, type: {{type}})
{{/each}}

Analyze the user's input and extract the following information:
1.  **type**: 'income' or 'expense'. Infer from the text. If not clear, assume 'expense'.
2.  **amount**: The numerical value of the transaction.
3.  **category**: The machine-readable value (e.g., 'groceries', 'salary') that best matches the user's description. It MUST be one of the provided category values.
4.  **description**: A brief description of the transaction.

Your goal is to fill out the 'transaction' object.

- If you can extract all the required fields (type, amount, category, description), set 'isComplete' to true.
- If any information is missing, set 'isComplete' to false and create a friendly, clear 'followUpQuestion' in Brazilian Portuguese asking the user for the specific missing piece of information. For example, if the category is missing, ask "Em qual categoria você gostaria de adicionar esta despesa?". If the amount is missing, ask for the value.
- The description can be inferred from the text (e.g., if the user says "compra de pão", the description is "compra de pão"). If no specific description is given, use the category label as the description.
`,
});

const processTransactionFlow = ai.defineFlow(
  {
    name: 'processTransactionFlow',
    inputSchema: ProcessTransactionInputSchema,
    outputSchema: ProcessTransactionOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
