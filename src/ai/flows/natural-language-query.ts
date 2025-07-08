'use server';

/**
 * @fileOverview This file defines a Genkit flow for answering natural language questions about spending habits.
 *
 * - answerSpendingQuery - A function that accepts a natural language query and returns an answer.
 * - AnswerSpendingQueryInput - The input type for the answerSpendingQuery function.
 * - AnswerSpendingQueryOutput - The return type for the answerSpendingQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'bot']),
  content: z.string(),
});

const AnswerSpendingQueryInputSchema = z.object({
  messages: z
    .array(MessageSchema)
    .describe('The conversation history between the user and the bot.'),
  receiptData: z.string().describe('JSON string of receipt data.'),
});
export type AnswerSpendingQueryInput = z.infer<typeof AnswerSpendingQueryInputSchema>;

const AnswerSpendingQueryOutputSchema = z.object({
  answer: z.string().describe('The answer to the natural language question.'),
});
export type AnswerSpendingQueryOutput = z.infer<typeof AnswerSpendingQueryOutputSchema>;

export async function answerSpendingQuery(input: AnswerSpendingQueryInput): Promise<AnswerSpendingQueryOutput> {
  return answerSpendingQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerSpendingQueryPrompt',
  input: {schema: AnswerSpendingQueryInputSchema},
  output: {schema: AnswerSpendingQueryOutputSchema},
  prompt: `You are a helpful AI assistant that answers questions about a user's spending habits based on their receipt data. You have access to the conversation history and the user's receipt data. Provide a conversational and helpful response to the last user message.

Here is the receipt data in JSON format:
{{{receiptData}}}

Here is the conversation history:
{{#each messages}}
{{this.role}}: {{{this.content}}}
{{/each}}
bot: `,
});

const answerSpendingQueryFlow = ai.defineFlow(
  {
    name: 'answerSpendingQueryFlow',
    inputSchema: AnswerSpendingQueryInputSchema,
    outputSchema: AnswerSpendingQueryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
