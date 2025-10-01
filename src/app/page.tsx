import { RideBookingForm } from '@/components/RideBookingForm';
import { RideList } from '@/components/RideList';
import { TripSuggestion } from '@/components/TripSuggestion';
import { getPastRides, getUpcomingRides } from '@/lib/data';

export default async function Home() {
  const pastRides = await getPastRides();
  const upcomingRides = await getUpcomingRides();

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <RideBookingForm />
          <TripSuggestion />
        </div>
        <div className="lg:col-span-3">
          <RideList pastRides={pastRides} upcomingRides={upcomingRides} />
        </div>
      </div>
    </div>
  );
}
