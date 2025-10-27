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
    .describe('A map of category to monthly budget goal for that category.'),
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
  prompt: `Você é um consultor financeiro. Com base na renda, despesas e metas de orçamento do usuário, forneça um resumo de sua saúde financeira. Seja conciso e use português do Brasil.

Renda: {{income}}
Despesas: {{expenses}}
Metas de Orçamento: {{#each budgetGoals}}{{{@key}}}: {{{this}}}{{#unless @last}}, {{/unless}}{{/each}}`,
});

const financialHealthOverviewFlow = ai.defineFlow(
  {
    name: 'financialHealthOverviewFlow',
    inputSchema: FinancialHealthOverviewInputSchema,
    outputSchema: FinancialHealthOverviewOutputSchema,
  },
  async input => {
    const {output} = await financialHealthOverviewPrompt(input);
    return output!;
  }
);
