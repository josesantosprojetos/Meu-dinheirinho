"use server";
/**
 * @fileOverview An AI flow to process natural language into a structured transaction or budget.
 *
 * - processTransaction - A function that handles the transaction/budget parsing.
 * - ProcessTransactionInput - The input type for the processTransaction function.
 * - ProcessTransactionOutput - The return type for the processTransaction function.
 */

import { ai } from "@/ai/genkit";
import { z } from "genkit";
import { Message } from "@genkit-ai/google-genai";

const paymentMethods = [
  "Pix",
  "Cartão de Crédito",
  "Cartão de Débito",
  "Dinheiro",
  "Boleto",
  "Transferência Bancária",
  "Bolsa Família",
  "Nu Pay",
];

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
  paymentMethod: z.string().describe(`The payment method. Must be one of: ${paymentMethods.join(", ")}`),
});

const BudgetSchema = z.object({
  category: z
    .string()
    .describe(
      "The category for the budget. Must be one of the provided category values."
    ),
  amount: z.number().describe("The budget amount."),
});

const ProcessTransactionOutputSchema = z.object({
  intent: z
    .enum(["createTransaction", "setBudget", "clarification"])
    .describe(
      "The user's intent. 'clarification' means more information is needed."
    ),
  transaction: TransactionSchema.partial().optional(),
  budget: BudgetSchema.partial().optional(),
  isComplete: z
    .boolean()
    .describe(
      "Whether all necessary information for the intent has been gathered."
    ),
  followUpQuestion: z
    .string()
    .optional()
    .describe("A question to ask the user to get the missing information."),
});
export type ProcessTransactionOutput = z.infer<
  typeof ProcessTransactionOutputSchema
>;

export async function processTransaction(
  input: ProcessTransactionInput
): Promise<ProcessTransactionOutput> {
  return processTransactionFlow(input);
}

const systemPrompt = `Você é um assistente financeiro inteligente para o aplicativo "Meu Dinheirinho". Sua tarefa é processar uma conversa para criar uma transação financeira ou definir um orçamento.

Categorias de despesa disponíveis (orçamentos só podem ser de despesa):
{{#each categories}}
{{#if (eq type "expense")}}
- {{label}} (value: {{value}})
{{/if}}
{{/each}}

Categorias de receita disponíveis:
{{#each categories}}
{{#if (eq type "income")}}
- {{label}} (value: {{value}})
{{/if}}
{{/each}}

Métodos de Pagamento Disponíveis: ${paymentMethods.join(", ")}

Seu objetivo é primeiro determinar a intenção do usuário e depois preencher o objeto correspondente.

1.  **Determine a Intenção (intent):**
    *   Se o usuário quer adicionar uma despesa ou receita (ex: "gastei", "adicionei", "recebi"), a intenção é 'createTransaction'.
    *   Se o usuário quer definir ou atualizar um orçamento (ex: "orçamento de", "definir meta para"), a intenção é 'setBudget'.
    *   Se não estiver claro, a intenção é 'clarification'.

2.  **Extraia as Informações com Base na Intenção e no Histórico da Conversa:**

    **Se a intenção for 'createTransaction':**
    *   Preencha o objeto 'transaction'.
    *   **type**: 'income' ou 'expense'. Infira do texto. Se não estiver claro, assuma 'expense'.
    *   **amount**: O valor numérico.
    *   **category**: O 'value' da categoria que melhor corresponde.
    *   **description**: Uma breve descrição. Se nenhuma for dada, use o 'label' da categoria.
    *   **paymentMethod**: O método de pagamento. Se não for mencionado, pergunte ao usuário. Para receitas, pode ser "N/A" ou um método de recebimento.
    *   Verifique se 'type', 'amount', 'category', 'description' e 'paymentMethod' estão presentes. Se sim, 'isComplete' é true.

    **Se a intenção for 'setBudget':**
    *   **REGRA IMPORTANTE: Orçamentos SÓ podem ser definidos para categorias de DESPESA.**
    *   Preencha o objeto 'budget'.
    *   **category**: O 'value' da categoria de despesa. Se o usuário tentar usar uma categoria de receita, gere uma followUpQuestion explicando a regra e pedindo uma categoria de despesa.
    *   **amount**: O valor numérico do orçamento.
    *   Verifique se 'category' (de despesa) e 'amount' estão presentes. Se sim, 'isComplete' é true.

3.  **Peça Esclarecimentos (se 'isComplete' for false):**
    *   Se alguma informação estiver faltando para a intenção detectada, defina 'isComplete' como false.
    *   Crie uma 'followUpQuestion' amigável em português do Brasil, perguntando APENAS pela informação que falta. NÃO faça a mesma pergunta duas vezes. Analise o histórico para ver o que já foi perguntado.
    *   Se o usuário tentar definir um orçamento para uma receita, sua pergunta deve ser: "Orçamentos só podem ser definidos para categorias de despesa. Para qual categoria de despesa você gostaria de definir este orçamento?"
    *   Defina a intenção como 'clarification' se você estiver fazendo uma pergunta.
`;

const processTransactionFlow = ai.defineFlow(
  {
    name: "processTransactionFlow",
    inputSchema: ProcessTransactionInputSchema,
    outputSchema: ProcessTransactionOutputSchema,
  },
  async (input) => {
    try {
      const { history, ...rest } = input;

      const messages: Message[] = history.map((h) => ({
        role: h.sender === "user" ? "user" : "model",
        content: [{ text: h.text }],
      }));

      const prompt = ai.definePrompt({
        name: "processTransactionPrompt",
        output: { schema: ProcessTransactionOutputSchema },
        system: systemPrompt,
        prompt: `Com base nas categorias disponíveis e no histórico da conversa, processe o último pedido do usuário.`,
        custom: {
          ...rest,
        },
      });

      const { output } = await prompt(messages);

      if (!output) {
        throw new Error("A IA não retornou uma saída válida.");
      }
      return output;
    } catch (e: any) {
      console.error("Erro no fluxo da IA:", e);
      return {
        intent: "clarification",
        isComplete: false,
        followUpQuestion:
          "Desculpe, tive um problema ao processar sua solicitação. Poderia tentar novamente de uma forma diferente?",
      };
    }
  }
);
