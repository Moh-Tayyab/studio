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
    <Card className="transition-all hover:shadow-lg bg-card/60 backdrop-blur-xl border">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-4">
        <div className="flex items-center gap-4">
           <div className="bg-primary/10 p-3 rounded-lg">
            <Car className="h-6 w-6 text-primary" />
           </div>
          <div className="grid gap-1">
            <p className="font-semibold text-lg">{isUpcoming ? 'Upcoming Ride' : 'Past Ride'}</p>
            <p className="text-sm text-muted-foreground">
              {new Date(ride.date).toLocaleDateString('en-US', {
                weekday: 'long',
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
          <Badge variant={isUpcoming ? 'default' : 'secondary'} className="rounded-md">{ride.vehicleType}</Badge>
          {!isUpcoming && ride.cost && (
            <>
              <DollarSign className="h-4 w-4" />
              <span>{ride.cost.toFixed(2)}</span>
            </>
          )}
        </div>
        <div className="relative grid gap-3 text-sm pl-4 before:absolute before:left-0 before:top-2 before:h-full before:w-px before:bg-border before:translate-x-[5.5px]">
          <div className="flex items-center gap-3">
             <div className="w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20 z-10"></div>
            <span className="font-medium">{ride.pickupLocation}</span>
          </div>
          <div className="flex items-center gap-3">
             <MapPin className="h-4 w-4 text-primary z-10 -ml-0.5" />
            <span className="font-medium">{ride.destination}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function RideList({ upcomingRides, pastRides }: RideListProps) {
  return (
    <Card className="w-full shadow-2xl h-full bg-card/60 backdrop-blur-xl border">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl font-bold">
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
             <ScrollArea className="h-[520px] -mr-4 pr-4">
                <div className="space-y-4 p-1">
                {upcomingRides.length > 0 ? (
                    upcomingRides.map((ride) => <RideCard key={ride.id} ride={ride} />)
                ) : (
                    <div className="flex flex-col items-center justify-center h-[450px] text-center">
                      <Car className="w-16 h-16 text-muted-foreground/50 mb-4" />
                      <p className="text-muted-foreground">No upcoming rides.</p>
                      <p className="text-sm text-muted-foreground/80">Book a new ride to see it here.</p>
                    </div>
                )}
                </div>
            </ScrollArea>
          </TabsContent>
          <TabsContent value="past">
             <ScrollArea className="h-[520px] -mr-4 pr-4">
                 <div className="space-y-4 p-1">
                {pastRides.length > 0 ? (
                    pastRides.map((ride) => <RideCard key={ride.id} ride={ride} />)
                ) : (
                     <div className="flex flex-col items-center justify-center h-[450px] text-center">
                      <Car className="w-16 h-16 text-muted-foreground/50 mb-4" />
                      <p className="text-muted-foreground">No past rides.</p>
                       <p className="text-sm text-muted-foreground/80">Completed rides will appear here.</p>
                    </div>
                )}
                </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
