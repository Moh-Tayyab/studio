'use client';

import { useState } from 'react';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { getTripSuggestion } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface Suggestion {
  suggestedDestination: string;
  reasoning: string;
}

export function TripSuggestion() {
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSuggest = async () => {
    setIsLoading(true);
    setSuggestion(null);
    const result = await getTripSuggestion();
    setIsLoading(false);
    if (result.success && result.data) {
      setSuggestion(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Suggestion Failed',
        description: result.error || 'Could not generate a trip suggestion.',
      });
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-primary" />
          Trip Suggestion
        </CardTitle>
        <CardDescription>
          Let AI predict your next destination based on your travel habits.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[120px] flex items-center justify-center">
        {isLoading ? (
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        ) : suggestion ? (
          <div className="text-center space-y-2">
            <p className="text-lg font-semibold text-foreground">
              {suggestion.suggestedDestination}
            </p>
            <p className="text-sm text-muted-foreground italic">
              "{suggestion.reasoning}"
            </p>
          </div>
        ) : (
          <p className="text-muted-foreground">Click the button to get a suggestion.</p>
        )}
      </CardContent>
      <CardFooter className="flex justify-center">
        {suggestion ? (
            <Button onClick={() => {}} className="w-full">
                Book this trip
                <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
        ) : (
            <Button onClick={handleSuggest} disabled={isLoading} className="w-full">
                {isLoading ? 'Thinking...' : 'Suggest My Next Trip'}
            </Button>
        )}
      </CardFooter>
    </Card>
  );
}
