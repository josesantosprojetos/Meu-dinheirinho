'use server';
/**
 * @fileOverview A simple chat flow that interacts with a generative AI model.
 *
 * - chat: The main function to handle a chat interaction.
 * - Message: The type for a single message in the chat history.
 * - ChatRequest: The input type for the chat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const MessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});
export type Message = z.infer<typeof MessageSchema>;

export const ChatRequestSchema = z.object({
  history: z.array(MessageSchema),
  message: z.string(),
});
export type ChatRequest = z.infer<typeof ChatRequestSchema>;

export async function chat(request: ChatRequest): Promise<string> {
  return chatFlow(request);
}

const chatPrompt = ai.definePrompt(
    {
        name: 'chatPrompt',
        input: { schema: ChatRequestSchema },
        prompt: `
            Você é um assistente de IA amigável e colaborativo, parte do Firebase Studio.
            Sua principal função é ajudar os usuários a refinar ideias e prompts para construir e modificar um aplicativo Next.js.
            Seja conciso, útil e foque na tarefa em questão.

            Histórico da Conversa:
            {{#each history}}
            {{role}}: {{content}}
            {{/each}}
            
            Nova Mensagem do Usuário:
            {{message}}
        `,
    }
)


const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatRequestSchema,
    outputSchema: z.string(),
  },
  async (request) => {
    const { text } = await ai.generate({
        prompt: await chatPrompt(request),
        model: 'googleai/gemini-1.5-flash-latest',
        config: {
            temperature: 0.7,
        },
    });

    return text;
  }
);
