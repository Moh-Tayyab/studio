'use server';

/**
 * @fileOverview A flow for suggesting locations based on user input and frequent destinations.
 *
 * This flow takes a user's text input and a list of their frequent locations
 * and returns a list of up to 4 relevant location suggestions.
 *
 * @exports {
 *   suggestLocations: (input: SuggestLocationsInput) => Promise<SuggestLocationsOutput>;
 *   SuggestLocationsInput: type; The input type for the suggestLocations function.
 *   SuggestLocationsOutput: type; The return type for the suggestLocations function.
 * }
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SuggestLocationsInputSchema = z.object({
  userInput: z.string().describe('The partial text input from the user for a location.'),
  frequentLocations: z.array(z.string()).describe('A list of the user\'s frequently visited locations.'),
});
export type SuggestLocationsInput = z.infer<typeof SuggestLocationsInputSchema>;

const SuggestLocationsOutputSchema = z.object({
  locations: z.array(z.string()).length(4).describe('An array of 4 suggested location strings.'),
});
export type SuggestLocationsOutput = z.infer<typeof SuggestLocationsOutputSchema>;

export async function suggestLocations(input: SuggestLocationsInput): Promise<SuggestLocationsOutput> {
  return suggestLocationsFlow(input);
}

const suggestLocationsPrompt = ai.definePrompt({
  name: 'suggestLocationsPrompt',
  input: { schema: SuggestLocationsInputSchema },
  output: { schema: SuggestLocationsOutputSchema },
  prompt: `You are a location suggestion assistant for a ride-hailing app.
Your task is to provide 4 relevant location suggestions based on the user's input and their frequent locations.

User Input: "{{userInput}}"

Frequent Locations:
{{#each frequentLocations}}
- {{this}}
{{/each}}

Suggestions should be a mix of autocompleting the user's input and including relevant frequent locations.
Prioritize suggestions that are likely to be what the user is typing. Return real-world-style addresses or points of interest.
Provide exactly 4 suggestions.`,
});

const suggestLocationsFlow = ai.defineFlow(
  {
    name: 'suggestLocationsFlow',
    inputSchema: SuggestLocationsInputSchema,
    outputSchema: SuggestLocationsOutputSchema,
  },
  async (input) => {
    const { output } = await suggestLocationsPrompt(input);
    return output!;
  }
);
