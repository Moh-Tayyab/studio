'use server';

import { suggestNextDestination } from '@/ai/flows/suggest-next-destination';
import { suggestLocations } from '@/ai/flows/suggest-locations';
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
      currentDate: new Date().toISOString(),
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

const LocationSuggestionResultSchema = z.object({
    success: z.boolean(),
    data: z.array(z.string()).nullable(),
    error: z.string().nullable(),
});

type LocationSuggestionResult = z.infer<typeof LocationSuggestionResultSchema>;

export async function getLocationSuggestions(query: string): Promise<LocationSuggestionResult> {
    if (!query) {
        return { success: true, data: frequentLocations.slice(0, 4), error: null };
    }

    try {
        const result = await suggestLocations({
            userInput: query,
            frequentLocations,
        });

        if (result && result.locations) {
            // Combine AI suggestions with frequent locations, filter out duplicates, and limit to 4
            const combined = [...result.locations, ...frequentLocations.filter(loc => loc.toLowerCase().includes(query.toLowerCase()))];
            const unique = Array.from(new Set(combined));
            return { success: true, data: unique.slice(0, 4), error: null };
        } else {
            return { success: false, data: null, error: 'Could not generate location suggestions.' };
        }
    } catch (error) {
        console.error('Error in getLocationSuggestions:', error);
        return { success: false, data: null, error: 'An unexpected error occurred.' };
    }
}
