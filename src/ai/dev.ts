'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/financial-health-overview.ts';
import '@/ai/flows/budget-adjustment-recommendations.ts';
import '@/ai/flows/process-transaction-flow.ts';
