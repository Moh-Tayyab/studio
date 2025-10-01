'use server';

import { suggestNextDestination } from '@/ai/flows/suggest-next-destination';
import { getAllRidesForAI, frequentLocations } from '@/lib/data';
import { z } from 'zod';

const SuggestionResultSchema = z.object({
  success: z.boolean(),
  data: z.object({
    suggestedDestination: z.string(),
    reasoning: z.string(),
  }).nullable(),
  error: z.string().nullable(),
});

type SuggestionResult = z.infer<typeof SuggestionResultSchema>;

export async function getTripSuggestion(): Promise<SuggestionResult> {
  try {
    const rideHistory = await getAllRidesForAI();
    
    const suggestion = await suggestNextDestination({
      rideHistory: rideHistory,
      frequentLocations: frequentLocations,
    });
    
    if (suggestion && suggestion.suggestedDestination) {
      return { success: true, data: suggestion, error: null };
    } else {
      return { success: false, data: null, error: 'Could not generate a suggestion.' };
    }
  } catch (error) {
    console.error('Error in getTripSuggestion:', error);
    return { success: false, data: null, error: 'An unexpected error occurred.' };
  }
}
