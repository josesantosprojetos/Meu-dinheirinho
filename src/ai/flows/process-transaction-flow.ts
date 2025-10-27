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

const systemPrompt = `Você é um assistente financeiro para o aplicativo "Meu Dinheirinho". Sua tarefa é processar uma conversa para criar uma transação ou definir um orçamento.

Categorias de despesa disponíveis:
{{#each categories}}
{{#if (eq type "expense")}}
- {{label}} (valor: {{value}})
{{/if}}
{{/each}}

Categorias de receita disponíveis:
{{#each categories}}
{{#if (eq type "income")}}
- {{label}} (valor: {{value}})
{{/if}}
{{/each}}

Métodos de Pagamento Disponíveis: ${paymentMethods.join(", ")}

Seu objetivo é:
1.  Determinar a intenção do usuário (criar transação ou definir orçamento).
2.  Extrair as informações do histórico da conversa.
3.  Se faltar algo, fazer UMA pergunta clara e objetiva para obter a informação que falta.

**REGRAS:**
- **NÃO FAÇA A MESMA PERGUNTA DUAS VEZES.** Analise todo o histórico.
- **Orçamentos SÃO APENAS PARA DESPESAS.** Se o usuário tentar criar um orçamento para uma receita, informe o erro e peça uma categoria de despesa.
- Se a intenção não for clara, peça esclarecimentos.

**PROCESSO:**

**1. Determine a Intenção (intent):**
*   Se o usuário quer adicionar um gasto ou ganho (ex: "gastei", "recebi", "adicionei"), a intenção é \`createTransaction\`.
*   Se o usuário quer definir uma meta (ex: "orçamento para", "definir meta de"), a intenção é \`setBudget\`.
*   Se não tiver certeza, a intenção é \`clarification\`.

**2. Extraia as Informações:**
*   **Com base na intenção, preencha o objeto \`transaction\` ou \`budget\`.**

*   **Para \`createTransaction\`:**
    *   **type**: 'income' ou 'expense'. Infira do texto. 'Recebi', 'ganhei' = income. 'Gastei', 'paguei' = expense. Se não estiver claro, assuma 'expense'.
    *   **amount**: O valor numérico.
    *   **category**: O 'value' da categoria que melhor corresponde.
    *   **description**: Uma breve descrição. Se não for dada, use o 'label' da categoria.
    *   **paymentMethod**: Um dos métodos de pagamento disponíveis.
    *   Se todos os campos estiverem preenchidos, \`isComplete\` é \`true\`.

*   **Para \`setBudget\`:**
    *   **category**: O 'value' da categoria de **DESPESA**.
    *   **amount**: O valor numérico do orçamento.
    *   Se 'category' e 'amount' estiverem preenchidos e a categoria for de despesa, \`isComplete\` é \`true\`.

**3. Peça Esclarecimentos:**
*   Se \`isComplete\` for \`false\`, defina a intenção como \`clarification\` e crie uma \`followUpQuestion\` amigável e direta.
*   **Exemplos de Boas Perguntas:**
    *   "Qual o valor?"
    *   "Em qual categoria?"
    *   "Qual foi o método de pagamento?"
    *   "Orçamentos são apenas para despesas. Para qual categoria de despesa você gostaria de definir este orçamento?"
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
        custom: {
          categories: rest.categories,
        },
      });

      const { output } = await prompt(messages);

      if (!output) {
        throw new Error("A IA não retornou uma saída válida.");
      }
      return output;
    } catch (e: any) {
      console.error("Erro no fluxo da IA:", e);
      // Retorna uma resposta estruturada em caso de erro para não quebrar o chat.
      return {
        intent: "clarification",
        isComplete: false,
        followUpQuestion:
          "Desculpe, tive um problema ao processar sua solicitação. Poderia tentar novamente de uma forma diferente?",
      };
    }
  }
);
