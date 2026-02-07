'use server';
/**
 * @fileOverview Extracts health trends data from a lab report image.
 *
 * - extractHealthTrends - A function that extracts time-series health data.
 * - ExtractHealthTrendsInput - The input type.
 * - ExtractHealthTrendsOutput - The output type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractHealthTrendsInputSchema = z.object({
  reportImage: z.string().describe('A data URI of the lab report image.'),
});
export type ExtractHealthTrendsInput = z.infer<
  typeof ExtractHealthTrendsInputSchema
>;

const TrendPointSchema = z.record(z.union([z.string(), z.number()])).and(z.object({
    date: z.string().describe('The date of the lab measurement (e.g., "Jan 23", "2023-01-15").'),
}));

const ExtractHealthTrendsOutputSchema = z.object({
  metrics: z.array(z.string()).describe('A list of metric names found in the trend data, excluding the "date" key. These should be in camelCase.'),
  trends: z.array(TrendPointSchema).describe('An array of data points over time. Each object must contain a "date" key and key-value pairs for each metric in camelCase.'),
});

export type ExtractHealthTrendsOutput = z.infer<
  typeof ExtractHealthTrendsOutputSchema
>;

export async function extractHealthTrends(
  input: ExtractHealthTrendsInput
): Promise<ExtractHealthTrendsOutput> {
  return extractHealthTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractHealthTrendsPrompt',
  input: {schema: ExtractHealthTrendsInputSchema},
  output: {schema: ExtractHealthTrendsOutputSchema},
  prompt: `You are a data extraction specialist. Your task is to analyze the provided lab report image and extract any time-series data for health metrics.

Look for tables or sections that show the same test result at different dates.

- Identify all health metrics that have historical data.
- For each point in time, extract the date and the value for each metric.
- The metric names in the output JSON should be camelCase identifiers (e.g., 'totalCholesterol' for "Total Cholesterol").
- The date can be in any format, but represent it consistently (e.g., "Jan 23", "July 2023").
- Format the output as an array of objects, where each object represents a point in time and contains a "date" key and keys for each metric.
- The 'metrics' field in the output should be a list of the camelCase metric keys you've used in the 'trends' array.

If no trend data is available in the report, return an empty array for "trends" and "metrics".

Lab Report Image:
{{media url=reportImage}}
`,
});

const extractHealthTrendsFlow = ai.defineFlow(
  {
    name: 'extractHealthTrendsFlow',
    inputSchema: ExtractHealthTrendsInputSchema,
    outputSchema: ExtractHealthTrendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
