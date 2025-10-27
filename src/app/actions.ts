"use server";

import {
  financialHealthOverview,
  type FinancialHealthOverviewInput,
} from "@/ai/flows/financial-health-overview";

export async function getFinancialOverviewAction(
  input: FinancialHealthOverviewInput
) {
  try {
    const result = await financialHealthOverview(input);
    return result;
  } catch (error) {
    console.error("Error fetching financial overview:", error);
    return { error: "Failed to generate financial overview. Please try again later." };
  }
}
