'use server';
/**
 * @fileOverview AI-powered budget adjustment recommendations flow.
 *
 * - getBudgetAdjustmentRecommendations - Analyzes spending and recommends budget adjustments.
 * - BudgetAdjustmentRecommendationsInput - Input type for budget analysis.
 * - BudgetAdjustmentRecommendationsOutput - Return type for recommendations.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BudgetAdjustmentRecommendationsInputSchema = z.object({
  spendingData: z.string().describe('User spending data in JSON format, including categories and amounts.'),
  budgetGoals: z.string().describe('User budget goals in JSON format, including categories and target amounts.'),
  financialGoals: z.string().describe('User high-level financial goals and timelines in JSON format.'),
});
export type BudgetAdjustmentRecommendationsInput = z.infer<typeof BudgetAdjustmentRecommendationsInputSchema>;

const BudgetAdjustmentRecommendationsOutputSchema = z.object({
  analysisSummary: z.string().describe('A summary of the user\'s current financial health and progress.'),
  recommendations: z.string().describe('Specific recommendations for adjusting budgets to better meet financial goals.'),
});
export type BudgetAdjustmentRecommendationsOutput = z.infer<typeof BudgetAdjustmentRecommendationsOutputSchema>;

export async function getBudgetAdjustmentRecommendations(
  input: BudgetAdjustmentRecommendationsInput
): Promise<BudgetAdjustmentRecommendationsOutput> {
  return budgetAdjustmentRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'budgetAdjustmentRecommendationsPrompt',
  input: {schema: BudgetAdjustmentRecommendationsInputSchema},
  output: {schema: BudgetAdjustmentRecommendationsOutputSchema},
  prompt: `You are a financial advisor analyzing a user's spending and budget to provide recommendations.

Analyze the user's spending data:
{{{spendingData}}}

Consider their budget goals:
{{{budgetGoals}}}

And understand their overarching financial goals:
{{{financialGoals}}}

Provide a summary of their financial health and progress towards their goals.  Then, recommend specific adjustments to their budgets to help them more effectively manage their finances and achieve their financial goals. Be specific with your recommendations.

Format the output as follows:
Analysis Summary: [Your analysis summary here]
Recommendations: [Your budget adjustment recommendations here]`,
});

const budgetAdjustmentRecommendationsFlow = ai.defineFlow(
  {
    name: 'budgetAdjustmentRecommendationsFlow',
    inputSchema: BudgetAdjustmentRecommendationsInputSchema,
    outputSchema: BudgetAdjustmentRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
