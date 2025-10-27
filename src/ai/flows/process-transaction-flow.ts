"use server";
/**
 * @fileOverview An AI flow to process natural language into a structured transaction.
 *
 * - processTransaction - A function that handles the transaction parsing.
 * - ProcessTransactionInput - The input type for the processTransaction function.
 * - ProcessTransactionOutput - The return type for the processTransaction function.
 */

import { ai } from "@/ai/genkit";
import { z } from "genkit";

const ProcessTransactionInputSchema = z.object({
  history: z
    .array(
      z.object({
        sender: z.enum(["user", "bot"]),
        text: z.string(),
      })
    )
    .describe("The full conversation history between the user and the bot."),
  categories: z
    .array(z.object({ value: z.string(), label: z.string(), type: z.string() }))
    .describe("The available categories for income and expenses."),
});
export type ProcessTransactionInput = z.infer<
  typeof ProcessTransactionInputSchema
>;

const TransactionSchema = z.object({
  type: z.enum(["income", "expense"]).describe("The type of the transaction."),
  amount: z.number().describe("The amount of the transaction."),
  category: z
    .string()
    .describe(
      "The category of the transaction. Must be one of the provided category values."
    ),
  description: z.string().describe("The description of the transaction."),
});

const ProcessTransactionOutputSchema = z.object({
  isComplete: z
    .boolean()
    .describe(
      "Whether the transaction has all the necessary information to be saved."
    ),
  transaction: TransactionSchema.partial().describe(
    "The transaction data, which may be partial if isComplete is false."
  ),
  followUpQuestion: z
    .string()
    .optional()
    .describe(
      "A question to ask the user to get the missing information."
    ),
});
export type ProcessTransactionOutput = z.infer<
  typeof ProcessTransactionOutputSchema
>;

export async function processTransaction(
  input: ProcessTransactionInput
): Promise<ProcessTransactionOutput> {
  return processTransactionFlow(input);
}

const prompt = ai.definePrompt({
  name: "processTransactionPrompt",
  input: { schema: ProcessTransactionInputSchema },
  output: { schema: ProcessTransactionOutputSchema },
  prompt: `Você é um assistente financeiro inteligente para o aplicativo "Meu Dinheirinho". Sua tarefa é processar uma conversa para criar uma transação financeira.

Analise o histórico da conversa:
{{#each history}}
- {{sender}}: {{text}}
{{/each}}

Categorias disponíveis:
{{#each categories}}
- {{label}} (value: {{value}}, type: {{type}})
{{/each}}

Seu objetivo é preencher o objeto 'transaction' analisando o histórico completo.

1.  **Analise o Histórico:** Leia toda a conversa para extrair as seguintes informações:
    *   **type**: 'income' ou 'expense'. Infira do texto. Se não estiver claro, assuma 'expense'.
    *   **amount**: O valor numérico da transação.
    *   **category**: O 'value' da categoria que melhor corresponde à descrição do usuário. DEVE ser um dos 'values' da lista de categorias.
    *   **description**: Uma breve descrição da transação. Se nenhuma descrição específica for dada (ex: "almoço"), use o 'label' da categoria correspondente (ex: "Refeição").

2.  **Verifique a Completude:**
    *   Se você conseguiu extrair todas as informações necessárias (type, amount, category, description) do histórico, defina 'isComplete' como true.
    *   Se alguma informação estiver faltando, defina 'isComplete' como false e crie uma 'followUpQuestion' amigável e clara em português do Brasil, perguntando APENAS pela informação que está faltando. NÃO faça a mesma pergunta duas vezes.

Exemplos de perguntas de acompanhamento:
- Se a categoria estiver faltando: "Em qual categoria você gostaria de adicionar esta despesa?"
- Se o valor estiver faltando: "Qual foi o valor?"
- Se a descrição não estiver clara: "Você poderia dar uma descrição para esta transação?"
`,
});

const processTransactionFlow = ai.defineFlow(
  {
    name: "processTransactionFlow",
    inputSchema: ProcessTransactionInputSchema,
    outputSchema: ProcessTransactionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
