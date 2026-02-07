'use server';
/**
 * @fileOverview Identifies potential health concerns based on abnormal lab values.
 *
 * - identifyPotentialHealthConcerns - A function that identifies potential health concerns from lab results.
 * - IdentifyPotentialHealthConcernsInput - The input type for the identifyPotentialHealthConcerns function.
 * - IdentifyPotentialHealthConcernsOutput - The return type for the identifyPotentialHealthConcerns function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyPotentialHealthConcernsInputSchema = z.object({
  reportImage: z
    .string()
    .describe('A data URI of the lab report image.'),
});
export type IdentifyPotentialHealthConcernsInput = z.infer<
  typeof IdentifyPotentialHealthConcernsInputSchema
>;

const IdentifyPotentialHealthConcernsOutputSchema = z.object({
  potentialHealthConcerns: z
    .object({
      english: z
        .string()
        .describe(
          'A summary of potential health concerns in English. Must include a disclaimer.'
        ),
      hindi: z
        .string()
        .describe(
          'A summary of potential health concerns in Hindi. Must include a disclaimer.'
        ),
      bengali: z
        .string()
        .describe(
          'A summary of potential health concerns in Bengali. Must include a disclaimer.'
        ),
    })
    .describe(
      'A summary of potential health concerns identified from the lab report, based on abnormal values, in three languages. This must not be a diagnosis.'
    ),
});
export type IdentifyPotentialHealthConcernsOutput = z.infer<
  typeof IdentifyPotentialHealthConcernsOutputSchema
>;

export async function identifyPotentialHealthConcerns(
  input: IdentifyPotentialHealthConcernsInput
): Promise<IdentifyPotentialHealthConcernsOutput> {
  return identifyPotentialHealthConcernsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyPotentialHealthConcernsPrompt',
  input: {schema: IdentifyPotentialHealthConcernsInputSchema},
  output: {schema: IdentifyPotentialHealthConcernsOutputSchema},
  prompt: `You are a medical assistant reviewing a patient's lab report.

  Identify any potential health concerns based on abnormal values in the report image.
  Do not provide a diagnosis. Only list potential concerns that should be discussed with a doctor.
  Provide the response in three languages as specified in the output schema.

  Lab Report Image:
  {{media url=reportImage}}

  For each language's response, you MUST include the following disclaimer at the end:
  English: "This information is for educational purposes only and is not a medical diagnosis. Please consult a qualified doctor."
  Hindi: "यह जानकारी केवल शैक्षिक उद्देश्यों के लिए है और यह कोई चिकित्सा निदान नहीं है। कृपया किसी योग्य चिकित्सक से परामर्श करें।"
  Bengali: "এই তথ্য শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে এবং এটি একটি মেডিকেল ডায়াগনোসিস নয়। অনুগ্রহ করে একজন যোগ্য ডাক্তারের সাথে পরামর্শ করুন।"
`,
});

const identifyPotentialHealthConcernsFlow = ai.defineFlow(
  {
    name: 'identifyPotentialHealthConcernsFlow',
    inputSchema: IdentifyPotentialHealthConcernsInputSchema,
    outputSchema: IdentifyPotentialHealthConcernsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
