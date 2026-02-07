'use server';

/**
 * @fileOverview Recommends a doctor specialty based on a lab report.
 *
 * - recommendDoctorSpecialty - A function that recommends a doctor specialty based on the lab report.
 * - RecommendDoctorSpecialtyInput - The input type for the recommendDoctorSpecialty function.
 * - RecommendDoctorSpecialtyOutput - The return type for the recommendDoctorSpecialty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendDoctorSpecialtyInputSchema = z.object({
  reportImage: z
    .string()
    .describe("A data URI of the patient's lab report image."),
});
export type RecommendDoctorSpecialtyInput = z.infer<typeof RecommendDoctorSpecialtyInputSchema>;

const RecommendDoctorSpecialtyOutputSchema = z.object({
  specialty: z.object({
    english: z.string().describe('The recommended doctor specialty in English.'),
    hindi: z.string().describe('The recommended doctor specialty in Hindi.'),
    bengali: z.string().describe('The recommended doctor specialty in Bengali.'),
  }),
  reason: z.object({
    english: z.string().describe('The reason for the recommendation in English.'),
    hindi: z.string().describe('The reason for the recommendation in Hindi.'),
    bengali: z.string().describe('The reason for the recommendation in Bengali.'),
  }),
});
export type RecommendDoctorSpecialtyOutput = z.infer<typeof RecommendDoctorSpecialtyOutputSchema>;

export async function recommendDoctorSpecialty(input: RecommendDoctorSpecialtyInput): Promise<RecommendDoctorSpecialtyOutput> {
  return recommendDoctorSpecialtyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendDoctorSpecialtyPrompt',
  input: {schema: RecommendDoctorSpecialtyInputSchema},
  output: {schema: RecommendDoctorSpecialtyOutputSchema},
  prompt: `Based on the following lab report image, please recommend the most appropriate doctor specialty for the patient to consult. Provide the specialty and a brief reason for your recommendation, in three languages as specified by the output schema: English, Hindi, and Bengali.\n\nLab Report Image:\n{{media url=reportImage}}`,
});

const recommendDoctorSpecialtyFlow = ai.defineFlow(
  {
    name: 'recommendDoctorSpecialtyFlow',
    inputSchema: RecommendDoctorSpecialtyInputSchema,
    outputSchema: RecommendDoctorSpecialtyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
