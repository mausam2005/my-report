'use server';

/**
 * @fileOverview This file defines a Genkit flow for explaining lab reports in a simplified manner.
 *
 * It includes functions to:
 * - explainLabReport - The main function to process and explain lab reports.
 * - ExplainLabReportInput - The input type for the explainLabReport function.
 * - ExplainLabReportOutput - The output type for the explainLabReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainLabReportInputSchema = z.object({
  reportImage: z
    .string()
    .describe('A data URI of the lab report image to be explained.'),
});

export type ExplainLabReportInput = z.infer<typeof ExplainLabReportInputSchema>;

const ExplainLabReportOutputSchema = z.object({
  explanation: z.object({
    english: z
      .string()
      .describe(
        'A very simple, short, and easy-to-understand explanation in English. Make points.'
      ),
    hindi: z
      .string()
      .describe(
        'A very simple, short, and easy-to-understand explanation in Hindi. Make points.'
      ),
    bengali: z
      .string()
      .describe(
        'A very simple, short, and easy-to-understand explanation in Bengali. Make points.'
      ),
  }),
});

export type ExplainLabReportOutput = z.infer<typeof ExplainLabReportOutputSchema>;

export async function explainLabReport(input: ExplainLabReportInput): Promise<ExplainLabReportOutput> {
  return explainLabReportFlow(input);
}

const explainLabReportPrompt = ai.definePrompt({
  name: 'explainLabReportPrompt',
  input: {schema: ExplainLabReportInputSchema},
  output: {schema: ExplainLabReportOutputSchema},
  prompt: `You are a patient health report assistant. Your responsibilities are to explain uploaded laboratory test reports.
Provide a very simple, short, and easy-to-understand explanation of the lab report results in three languages: English, Hindi, and Bengali.
For each language, use bullet points for clarity.
You must not diagnose diseases, prescribe medicines, or replace a licensed doctor.
Always include this disclaimer at the end of EACH explanation (in the respective language):
English: "This information is for educational purposes only and is not a medical diagnosis. Please consult a qualified doctor."
Hindi: "यह जानकारी केवल शैक्षिक उद्देश्यों के लिए है और यह कोई चिकित्सा निदान नहीं है। कृपया किसी योग्य चिकित्सक से परामर्श करें।"
Bengali: "এই তথ্য শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে এবং এটি একটি মেডিকেল ডায়াগনোসিস নয়। অনুগ্রহ করে একজন যোগ্য ডাক্তারের সাথে পরামর্শ করুন।"
Keep responses clear, calm, reassuring, and easy for non-medical users to understand.

Here is the lab report image:

{{media url=reportImage}}`,
});

const explainLabReportFlow = ai.defineFlow(
  {
    name: 'explainLabReportFlow',
    inputSchema: ExplainLabReportInputSchema,
    outputSchema: ExplainLabReportOutputSchema,
  },
  async input => {
    const {output} = await explainLabReportPrompt(input);
    return output!;
  }
);
