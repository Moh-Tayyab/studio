'use client';

import {
  Calendar,
  Car,
  Clock,
  DollarSign,
  MapPin,
  MoreVertical,
} from 'lucide-react';
import type { Ride } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from './ui/scroll-area';

interface RideListProps {
  upcomingRides: Ride[];
  pastRides: Ride[];
}

function RideCard({ ride }: { ride: Ride }) {
  const isUpcoming = ride.status === 'upcoming';
  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-4">
        <div className="flex items-center gap-4">
           <div className="bg-primary/10 p-3 rounded-full">
            <Car className="h-5 w-5 text-primary" />
           </div>
          <div className="grid gap-1">
            <p className="font-semibold">{isUpcoming ? 'Upcoming Ride' : 'Past Ride'}</p>
            <p className="text-sm text-muted-foreground">
              {new Date(ride.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="ghost" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View Details</DropdownMenuItem>
            {isUpcoming && <DropdownMenuItem>Cancel Ride</DropdownMenuItem>}
            {!isUpcoming && <DropdownMenuItem>Rebook</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{ride.time}</span>
          <Badge variant="outline">{ride.vehicleType}</Badge>
          {!isUpcoming && ride.cost && (
            <>
              <DollarSign className="h-4 w-4" />
              <span>{ride.cost.toFixed(2)}</span>
            </>
          )}
        </div>
        <div className="grid gap-2 text-sm">
          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="font-medium">{ride.pickupLocation}</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-accent-foreground" />
            <span className="font-medium">{ride.destination}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function RideList({ upcomingRides, pastRides }: RideListProps) {
  return (
    <Card className="w-full shadow-lg h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-6 w-6" />
          Your Rides
        </CardTitle>
        <CardDescription>View your upcoming and past rides.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="upcoming">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming">
             <ScrollArea className="h-[450px]">
                <div className="space-y-4 p-1">
                {upcomingRides.length > 0 ? (
                    upcomingRides.map((ride) => <RideCard key={ride.id} ride={ride} />)
                ) : (
                    <p className="text-muted-foreground text-center py-8">No upcoming rides.</p>
                )}
                </div>
            </ScrollArea>
          </TabsContent>
          <TabsContent value="past">
             <ScrollArea className="h-[450px]">
                 <div className="space-y-4 p-1">
                {pastRides.length > 0 ? (
                    pastRides.map((ride) => <RideCard key={ride.id} ride={ride} />)
                ) : (
                    <p className="text-muted-foreground text-center py-8">No past rides.</p>
                )}
                </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
