export type Ride = {
  id: string;
  pickupLocation: string;
  destination: string;
  date: string;
  time: string;
  cost?: number;
  vehicleType: 'Standard' | 'Premium' | 'SUV';
  status: 'upcoming' | 'completed' | 'cancelled';
};

export type User = {
  name: string;
  email: string;
  avatarUrl: string;
};
