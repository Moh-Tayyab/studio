
'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format, parse } from 'date-fns';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Car,
  Clock,
  Crosshair,
  Loader2,
  MapPin,
  Users,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { getLocationSuggestions } from '@/app/actions';
import { frequentLocations } from '@/lib/data';

const formSchema = z.object({
  pickup: z.string().min(1, 'Pickup location is required.'),
  destination: z.string().min(1, 'Destination is required.'),
  vehicleType: z.string().min(1, 'Please select a vehicle type.'),
  schedule: z.boolean().default(false),
  date: z.date().optional(),
  time: z.string().optional(),
});

function LocationInput({ field, form, handleDetectLocation, isDetectingLocation, label, name }: any) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const fetchSuggestions = async (query: string) => {
    setIsLoading(true);
    const result = await getLocationSuggestions(query);
    if (result.success && result.data) {
      setSuggestions(result.data);
    } else {
      setSuggestions([]);
    }
    setIsLoading(false);
    setShowSuggestions(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    field.onChange(e);
    const query = e.target.value;
    if (query.length > 2) {
      fetchSuggestions(query);
    } else {
      setSuggestions(frequentLocations.slice(0, 4));
      setShowSuggestions(true);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    form.setValue(name, suggestion);
    setShowSuggestions(false);
  };
  
  useEffect(() => {
    if (field.value === '') {
       setSuggestions(frequentLocations.slice(0, 4));
    }
  }, [field.value]);

  return (
    <FormItem>
      <FormLabel className="font-semibold">{label}</FormLabel>
      <FormControl>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder={`Enter ${label.toLowerCase()} address`}
            {...field}
            onChange={handleInputChange}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            className="pl-10 h-12 pr-12 text-base"
            autoComplete="off"
          />
          {name === 'pickup' && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9"
              onClick={handleDetectLocation}
              disabled={isDetectingLocation}
              aria-label="Detect current location"
            >
              {isDetectingLocation ? (
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              ) : (
                <Crosshair className="h-5 w-5 text-muted-foreground hover:text-primary" />
              )}
            </Button>
          )}

          {showSuggestions && (
            <Card className="absolute z-10 w-full mt-2 shadow-xl bg-card/80 backdrop-blur-sm">
              <CardContent className="p-2">
                {isLoading ? (
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {suggestions.map((suggestion, index) => (
                      <li key={index}>
                        <Button
                          type="button"
                          variant="ghost"
                          className="w-full justify-start h-auto py-2.5 px-3 text-left text-base"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  );
}


export function RideBookingForm() {
  const [isScheduling, setIsScheduling] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pickup: '',
      destination: '',
      vehicleType: 'Standard',
      schedule: false,
    },
  });

  const handleDetectLocation = () => {
    setIsDetectingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, you'd use a geocoding service to convert lat/lng to an address.
          // For this demo, we'll just use a placeholder.
          form.setValue('pickup', 'My Current Location');
          setIsDetectingLocation(false);
          toast({
            title: 'Location Detected',
            description: 'Pickup location has been set to your current location.',
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
          setIsDetectingLocation(false);
          toast({
            variant: 'destructive',
            title: 'Location Error',
            description: 'Could not detect your location. Please grant permission or enter it manually.',
          });
        }
      );
    } else {
      setIsDetectingLocation(false);
      toast({
        variant: 'destructive',
        title: 'Unsupported Browser',
        description: 'Geolocation is not supported by your browser.',
      });
    }
  };

  const scheduleNotification = (pickupTime: Date, destination: string) => {
    const NOTIFICATION_LEAD_TIME = 5 * 60 * 1000; // 5 minutes in milliseconds
    const notificationTime = pickupTime.getTime() - NOTIFICATION_LEAD_TIME;
    const now = new Date().getTime();

    if (notificationTime > now) {
      const delay = notificationTime - now;
      setTimeout(() => {
        const notification = new Notification('Your ride is approaching!', {
          body: `Time to head out for your trip to ${destination}. Your driver will arrive in about 5 minutes.`,
          icon: '/car-marker.svg'
        });
      }, delay);
    }
  };


  const requestNotificationPermissionAndSchedule = (pickupTime: Date, destination: string) => {
    if (!('Notification' in window)) {
      toast({
        variant: 'destructive',
        title: 'Notifications not supported',
        description: 'This browser does not support desktop notifications.',
      });
      return;
    }

    if (Notification.permission === 'granted') {
      scheduleNotification(pickupTime, destination);
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          scheduleNotification(pickupTime, destination);
        } else {
          toast({
            title: 'Notification permission denied',
            description: 'You won\'t receive a reminder for your ride.',
          });
        }
      });
    }
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    toast({
      title: 'Ride Booked!',
      description: `Your ${values.vehicleType} ride has been successfully booked.`,
    });
    
    if (values.schedule && values.date && values.time) {
      const [hours, minutes] = values.time.split(':');
      const pickupDateTime = new Date(values.date);
      pickupDateTime.setHours(parseInt(hours, 10));
      pickupDateTime.setMinutes(parseInt(minutes, 10));
      
      requestNotificationPermissionAndSchedule(pickupDateTime, values.destination);
    }

    // In a real app, this would be a unique ID from the backend
    const rideId = '12345';
    // For scheduled rides, we don't navigate immediately.
    if (!values.schedule) {
        router.push(`/ride/${rideId}`);
    }

    form.reset();
    setIsScheduling(false);
  }

  return (
    <Card className="w-full shadow-2xl bg-card/60 backdrop-blur-xl border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-bold">
          Book Your Next Ride
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="pickup"
                render={({ field }) => (
                  <LocationInput 
                    field={field} 
                    form={form} 
                    handleDetectLocation={handleDetectLocation} 
                    isDetectingLocation={isDetectingLocation}
                    label="Pickup Location"
                    name="pickup"
                  />
                )}
              />
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <LocationInput 
                    field={field} 
                    form={form} 
                    label="Destination"
                    name="destination"
                  />
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="vehicleType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">Vehicle Type</FormLabel>
                   <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12 text-base">
                        <div className="flex items-center gap-3">
                           <Users className="h-5 w-5 text-muted-foreground" />
                           <SelectValue placeholder="Select a vehicle type" />
                        </div>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Standard">Standard</SelectItem>
                      <SelectItem value="Premium">Premium</SelectItem>
                      <SelectItem value="SUV">SUV</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="schedule"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base font-semibold">Schedule for later</FormLabel>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked);
                        setIsScheduling(checked);
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {isScheduling && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in-20">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={'outline'}
                              className={cn(
                                'w-full justify-start pl-3 text-left font-normal h-12 text-base',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? (
                                format(field.value, 'PPP')
                              ) : (
                                <span>Pick a date</span>
                              )}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time</FormLabel>
                       <FormControl>
                        <div className="relative">
                          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input type="time" {...field} className="pl-10 h-12 text-base" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <Button type="submit" className="w-full text-lg font-semibold h-14" size="lg">
              {isScheduling ? 'Schedule Ride' : 'Book a Ride Now'}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
