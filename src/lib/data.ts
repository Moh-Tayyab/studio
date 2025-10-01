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
    pickupLocation: '123 Main St, Anytown, USA',
    destination: 'Anytown Airport (ATW)',
    date: '2024-08-15',
    time: '14:30',
    vehicleType: 'Premium',
    status: 'upcoming',
  },
  {
    id: '2',
    pickupLocation: 'Work, 456 Business Ave',
    destination: 'Home, 789 Residential Rd',
    date: '2024-08-16',
    time: '18:00',
    vehicleType: 'Standard',
    status: 'upcoming',
  },
];

const pastRides: Ride[] = [
  {
    id: '3',
    pickupLocation: 'Home, 789 Residential Rd',
    destination: 'Downtown Restaurant',
    date: '2024-08-01',
    time: '19:00',
    cost: 25.50,
    vehicleType: 'Standard',
    status: 'completed',
  },
  {
    id: '4',
    pickupLocation: 'Anytown Airport (ATW)',
    destination: 'Home, 789 Residential Rd',
    date: '2024-07-28',
    time: '22:00',
    cost: 45.00,
    vehicleType: 'SUV',
    status: 'completed',
  },
  {
    id: '5',
    pickupLocation: 'Home, 789 Residential Rd',
    destination: 'Work, 456 Business Ave',
    date: '2024-07-28',
    time: '08:30',
    cost: 15.75,
    vehicleType: 'Standard',
    status: 'completed',
  },
    {
    id: '6',
    pickupLocation: 'Work, 456 Business Ave',
    destination: 'Gym, 101 Fitness Ln',
    date: '2024-07-27',
    time: '17:30',
    cost: 12.20,
    vehicleType: 'Standard',
    status: 'completed',
  },
];

export const frequentLocations = ['Home, 789 Residential Rd', 'Work, 456 Business Ave', 'Anytown Airport (ATW)'];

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
