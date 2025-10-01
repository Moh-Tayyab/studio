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
    .describe("The user's past ride history, including pickup and destination locations and timestamps."),
  frequentLocations: z
    .array(z.string())
    .describe("A list of the user's frequently visited locations, such as 'home' or 'work'."),
  currentDate: z.string().datetime().describe('The current date and time.'),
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
  prompt: `You are a ride-hailing app assistant. Your job is to suggest the most likely next destination for a user.

Analyze the user's ride history and frequent locations. Consider the current time to predict their next move. For example, if it's a weekday morning, they might be going to work. If it's a Friday evening, they might be going to a restaurant or airport.

Current Time: {{currentDate}}

Ride History:
{{#each rideHistory}}
- From {{pickupLocation}} to {{destination}} on {{timestamp}}
{{/each}}

Frequent Locations:
{{#each frequentLocations}}
- {{this}}
{{/each}}

Based on this data, suggest the most probable next destination and provide a brief, one-sentence reasoning for your suggestion.`,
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
