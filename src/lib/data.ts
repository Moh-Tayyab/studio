import type { Ride, User } from './types';
import { PlaceHolderImages } from './placeholder-images';

const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar');

const user: User = {
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  avatarUrl: userAvatar?.imageUrl || 'https://picsum.photos/seed/1/40/40',
};

const upcomingRides: Ride[] = [
  {
    id: '1',
    pickupLocation: 'Plot 123, Street 5, Clifton Block 4, Karachi',
    destination: 'Jinnah International Airport (KHI)',
    date: '2024-08-15',
    time: '14:30',
    vehicleType: 'Premium',
    status: 'upcoming',
  },
  {
    id: '2',
    pickupLocation: 'I.I. Chundrigar Road, Karachi',
    destination: 'DHA Phase 6, Karachi',
    date: '2024-08-16',
    time: '18:00',
    vehicleType: 'Standard',
    status: 'upcoming',
  },
];

const pastRides: Ride[] = [
  {
    id: '3',
    pickupLocation: 'DHA Phase 6, Karachi',
    destination: 'Do Darya, Karachi',
    date: '2024-08-01',
    time: '19:00',
    cost: 25.50,
    vehicleType: 'Standard',
    status: 'completed',
  },
  {
    id: '4',
    pickupLocation: 'Jinnah International Airport (KHI)',
    destination: 'DHA Phase 6, Karachi',
    date: '2024-07-28',
    time: '22:00',
    cost: 45.00,
    vehicleType: 'SUV',
    status: 'completed',
  },
  {
    id: '5',
    pickupLocation: 'DHA Phase 6, Karachi',
    destination: 'I.I. Chundrigar Road, Karachi',
    date: '2024-07-28',
    time: '08:30',
    cost: 15.75,
    vehicleType: 'Standard',
    status: 'completed',
  },
    {
    id: '6',
    pickupLocation: 'I.I. Chundrigar Road, Karachi',
    destination: 'Shapes Gym, Tariq Road, Karachi',
    date: '2024-07-27',
    time: '17:30',
    cost: 12.20,
    vehicleType: 'Standard',
    status: 'completed',
  },
];

export const frequentLocations = ['DHA Phase 6, Karachi', 'I.I. Chundrigar Road, Karachi', 'Jinnah International Airport (KHI)'];

export const getUpcomingRides = async (): Promise<Ride[]> => {
  return new Promise(resolve => setTimeout(() => resolve(upcomingRides), 500));
};

export const getPastRides = async (): Promise<Ride[]> => {
  return new Promise(resolve => setTimeout(() => resolve(pastRides), 500));
};

export const getUser = async (): Promise<User> => {
  return new Promise(resolve => setTimeout(() => resolve(user), 500));
}

export const getAllRidesForAI = async (): Promise<any[]> => {
    const allRides = [...pastRides, ...upcomingRides];
    return new Promise(resolve => setTimeout(() => resolve(allRides.map(ride => ({
        pickupLocation: ride.pickupLocation,
        destination: ride.destination,
        timestamp: new Date(`${ride.date}T${ride.time}:00`).toISOString(),
    }))), 100));
}
