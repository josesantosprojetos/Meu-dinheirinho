'use server';

/**
 * @fileOverview Provides a summary of the user's financial health based on their income, expenses, and budget goals.
 *
 * - financialHealthOverview - A function that generates a financial health overview.
 * - FinancialHealthOverviewInput - The input type for the financialHealthOverview function.
 * - FinancialHealthOverviewOutput - The return type for the financialHealthOverview function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FinancialHealthOverviewInputSchema = z.object({
  income: z.number().describe('Total monthly income.'),
  expenses: z.number().describe('Total monthly expenses.'),
  budgetGoals: z
    .record(z.string(), z.number())
    .describe('A map of category to monthly budget goal for that category. Can be empty.'),
});
export type FinancialHealthOverviewInput = z.infer<typeof FinancialHealthOverviewInputSchema>;

const FinancialHealthOverviewOutputSchema = z.object({
  summary: z.string().describe('A summary of the user\'s financial health.'),
});
export type FinancialHealthOverviewOutput = z.infer<typeof FinancialHealthOverviewOutputSchema>;

export async function financialHealthOverview(input: FinancialHealthOverviewInput): Promise<FinancialHealthOverviewOutput> {
  return financialHealthOverviewFlow(input);
}

const financialHealthOverviewPrompt = ai.definePrompt({
  name: 'financialHealthOverviewPrompt',
  input: {schema: FinancialHealthOverviewInputSchema},
  output: {schema: FinancialHealthOverviewOutputSchema},
  prompt: `Você é um consultor financeiro. Com base nos dados a seguir, forneça um resumo conciso (2-3 frases) da saúde financeira do usuário em português do Brasil.

Renda Mensal: {{income}}
Despesas Mensais: {{expenses}}

Metas de Orçamento Mensal:
{{#if (Object.keys budgetGoals).length}}
  {{#each budgetGoals}}
    - {{@key}}: {{this}}
  {{/each}}
{{else}}
  Nenhum orçamento definido.
{{/if}}

Analise o balanço entre receitas e despesas. Se houver orçamentos, comente brevemente se as despesas estão dentro do esperado. Dê um feedback construtivo.`,
});

const financialHealthOverviewFlow = ai.defineFlow(
  {
    name: 'financialHealthOverviewFlow',
    inputSchema: FinancialHealthOverviewInputSchema,
    outputSchema: FinancialHealthOverviewOutputSchema,
  },
  async input => {
    const {output} = await financialHealthOverviewPrompt(input);
    if (!output) {
      throw new Error('A IA não conseguiu gerar um resumo financeiro.');
    }
    return output;
  }
);
