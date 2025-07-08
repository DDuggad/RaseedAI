// The extractLineItems flow extracts line items, quantities, and prices from a receipt image.

'use server';

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import {z} from 'genkit';

const ExtractLineItemsInputSchema = z.object({
  receiptDataUri: z
    .string()
    .describe(
      "A photo of a receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractLineItemsInput = z.infer<typeof ExtractLineItemsInputSchema>;

const ExtractLineItemsOutputSchema = z.object({
  merchantName: z.string().describe('The name of the merchant or store.'),
  transactionDate: z
    .string()
    .describe('The date of the transaction in YYYY-MM-DD format.'),
  lineItems: z
    .array(
      z.object({
        description: z.string().describe('Description of the item.'),
        quantity: z.number().describe('Quantity of the item.'),
        price: z.number().describe('Price of the item.'),
      })
    )
    .describe('The line items extracted from the receipt.'),
});
export type ExtractLineItemsOutput = z.infer<
  typeof ExtractLineItemsOutputSchema
>;

export async function extractLineItems(
  input: ExtractLineItemsInput
): Promise<ExtractLineItemsOutput> {
  return extractLineItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractLineItemsPrompt',
  model: googleAI.model('gemini-2.5-flash'),
  input: {schema: ExtractLineItemsInputSchema},
  output: {schema: ExtractLineItemsOutputSchema},
  prompt: `You are an expert receipt parser.

You will be provided a photo of a receipt, and your job is to extract the merchant name, transaction date, line items, quantities, and prices from the receipt.

Return a JSON object with the merchant name, transaction date, and an array of line items. Each line item should have a description, quantity, and price.

Receipt: {{media url=receiptDataUri}}
`,
});

const extractLineItemsFlow = ai.defineFlow(
  {
    name: 'extractLineItemsFlow',
    inputSchema: ExtractLineItemsInputSchema,
    outputSchema: ExtractLineItemsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
