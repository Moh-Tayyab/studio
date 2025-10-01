'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting the next ride destination to a user.
 *
 * It takes into account the user's past ride history and frequently visited locations like 'home' or 'work'.
 * The flow uses a prompt to generate a suggestion for the next destination.
 *
 * @exports {
 *   suggestNextDestination: (input: SuggestNextDestinationInput) => Promise<SuggestNextDestinationOutput>;
 *   SuggestNextDestinationInput: type; The input type for the suggestNextDestination function.
 *   SuggestNextDestinationOutput: type; The return type for the suggestNextDestination function.
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNextDestinationInputSchema = z.object({
  rideHistory: z
    .array(
      z.object({
        pickupLocation: z.string(),
        destination: z.string(),
        timestamp: z.string().datetime(),
      })
    )
    .describe('The user\'s past ride history, including pickup and destination locations and timestamps.'),
  frequentLocations: z
    .array(z.string())
    .describe('A list of the user\'s frequently visited locations, such as \'home\' or \'work\'.'),
});
export type SuggestNextDestinationInput = z.infer<typeof SuggestNextDestinationInputSchema>;

const SuggestNextDestinationOutputSchema = z.object({
  suggestedDestination: z
    .string()
    .describe('The suggested next destination for the user based on their ride history and frequent locations.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the suggested destination, explaining why it was chosen.'),
});
export type SuggestNextDestinationOutput = z.infer<typeof SuggestNextDestinationOutputSchema>;

export async function suggestNextDestination(
  input: SuggestNextDestinationInput
): Promise<SuggestNextDestinationOutput> {
  return suggestNextDestinationFlow(input);
}

const suggestNextDestinationPrompt = ai.definePrompt({
  name: 'suggestNextDestinationPrompt',
  input: {schema: SuggestNextDestinationInputSchema},
  output: {schema: SuggestNextDestinationOutputSchema},
  prompt: `You are a ride-hailing app assistant. Your job is to suggest the most likely next destination for the user based on their past ride history and frequent locations.

Ride History:
{{#each rideHistory}}
- From {{pickupLocation}} to {{destination}} on {{timestamp}}
{{/each}}

Frequent Locations: {{frequentLocations}}

Consider the time of day, day of the week, and the user's past travel patterns to suggest the most likely destination. Explain your reasoning.

Suggested Destination:`, // Prompt should request a location.
});

const suggestNextDestinationFlow = ai.defineFlow(
  {
    name: 'suggestNextDestinationFlow',
    inputSchema: SuggestNextDestinationInputSchema,
    outputSchema: SuggestNextDestinationOutputSchema,
  },
  async input => {
    const {output} = await suggestNextDestinationPrompt(input);
    return output!;
  }
);
