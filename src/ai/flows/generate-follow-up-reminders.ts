'use server';
/**
 * @fileOverview Generates follow-up reminders based on a lab report.
 *
 * - generateFollowUpReminders - A function that creates follow-up reminders.
 * - GenerateFollowUpRemindersInput - The input type.
 * - GenerateFollowUpRemindersOutput - The output type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFollowUpRemindersInputSchema = z.object({
  reportImage: z
    .string()
    .describe('A data URI of the lab report image.'),
});
export type GenerateFollowUpRemindersInput = z.infer<
  typeof GenerateFollowUpRemindersInputSchema
>;

const ReminderSchema = z.object({
  english: z.string().describe('The follow-up reminder in English. May contain HTML.'),
  hindi: z.string().describe('The follow-up reminder in Hindi. May contain HTML.'),
  bengali: z.string().describe('The follow-up reminder in Bengali. May contain HTML.'),
});

const GenerateFollowUpRemindersOutputSchema = z.object({
  reminders: z.array(ReminderSchema).describe('An array of follow-up reminders.'),
});
export type GenerateFollowUpRemindersOutput = z.infer<
  typeof GenerateFollowUpRemindersOutputSchema
>;

export async function generateFollowUpReminders(
  input: GenerateFollowUpRemindersInput
): Promise<GenerateFollowUpRemindersOutput> {
  return generateFollowUpRemindersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFollowUpRemindersPrompt',
  input: {schema: GenerateFollowUpRemindersInputSchema},
  output: {schema: GenerateFollowUpRemindersOutputSchema},
  prompt: `You are a medical assistant. Based on the provided lab report, generate a list of concise follow-up reminders for the patient.

For each reminder, specify the test or check-up needed and a recommended timeframe (e.g., 'in 3 months', 'in 1 year'). Use <strong> tags to highlight the timeframe.

If no specific follow-up is indicated by the report, generate a single reminder stating that no immediate follow-ups are necessary based on this report, but a routine check-up is always advisable.

Provide each reminder in English, Hindi, and Bengali. Output an array of these reminder objects.

Lab Report Image:
{{media url=reportImage}}
`,
});

const generateFollowUpRemindersFlow = ai.defineFlow(
  {
    name: 'generateFollowUpRemindersFlow',
    inputSchema: GenerateFollowUpRemindersInputSchema,
    outputSchema: GenerateFollowUpRemindersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
