'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating sales reports using AI.
 *
 * - generateSalesReport - A function that generates a sales report summarizing key trends and insights from transaction data.
 * - GenerateSalesReportInput - The input type for the generateSalesReport function.
 * - GenerateSalesReportOutput - The return type for the generateSalesReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSalesReportInputSchema = z.object({
  transactionData: z
    .string()
    .describe(
      'A string containing raw transaction data, including sales, costs, dates, product names, etc.'
    ),
  reportFormatInstructions: z
    .string()
    .optional()
    .describe(
      'Optional instructions on the format, style, or specific information to include in the report.'
    ),
});
export type GenerateSalesReportInput = z.infer<typeof GenerateSalesReportInputSchema>;

const GenerateSalesReportOutputSchema = z.object({
  report: z
    .string()
    .describe(
      'A comprehensive sales report summarizing key trends and insights from the transaction data.'
    ),
});
export type GenerateSalesReportOutput = z.infer<typeof GenerateSalesReportOutputSchema>;

export async function generateSalesReport(
  input: GenerateSalesReportInput
): Promise<GenerateSalesReportOutput> {
  return generateSalesReportFlow(input);
}

const generateSalesReportPrompt = ai.definePrompt({
  name: 'generateSalesReportPrompt',
  input: {schema: GenerateSalesReportInputSchema},
  output: {schema: GenerateSalesReportOutputSchema},
  prompt: `You are an AI assistant designed to generate insightful sales reports from transaction data.

  You will analyze the provided transaction data and create a comprehensive sales report that summarizes key trends and insights.
  The report should be clear, concise, and actionable, providing valuable information to business owners.

  Transaction Data:
  {{transactionData}}

  Report Format Instructions (optional):
  {{reportFormatInstructions}}

  Based on the above information, generate a sales report.`,
});

const generateSalesReportFlow = ai.defineFlow(
  {
    name: 'generateSalesReportFlow',
    inputSchema: GenerateSalesReportInputSchema,
    outputSchema: GenerateSalesReportOutputSchema,
  },
  async input => {
    const {output} = await generateSalesReportPrompt(input);
    return output!;
  }
);
