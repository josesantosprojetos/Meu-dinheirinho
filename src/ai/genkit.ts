'use client';
import { genkit } from '@genkit-ai/core';
import { googleAI } from '@genkit-ai/google-genai';
// import { firebase } from '@genkit-ai/firebase';

export const ai = genkit({
  plugins: [
    googleAI({
      // apiKey: 'YOUR_GOOGLE_AI_API_KEY' // Recommended to set in .env
    }),
    // firebase(), // Removido temporariamente para resolver problemas de dependência
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});
