
'use client';

import { useEffect, useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { Car, Clock, Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

// Default to a location in San Francisco if geolocation is not available
const SAN_FRANCISCO_LAT = 37.7749;
const SAN_FRANCISCO_LNG = -122.4194;

export default function RideStatusPage({ params }: { params: { id: string } }) {
  const [driverLocation, setDriverLocation] = useState<{lat: number, lng: number} | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  const driverAvatar = PlaceHolderImages.find((img) => img.id === 'driver-avatar');

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  useEffect(() => {
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(userPos);
          // For demo, place driver nearby
          setDriverLocation({
            lat: position.coords.latitude + 0.02,
            lng: position.coords.longitude + 0.02,
          });
        },
        () => {
          console.warn('Could not get user location. Defaulting to San Francisco.');
          // Use default if permission denied
          setUserLocation({ lat: SAN_FRANCISCO_LAT, lng: SAN_FRANCISCO_LNG });
          setDriverLocation({ lat: SAN_FRANCISCO_LAT + 0.02, lng: SAN_FRANCISCO_LNG + 0.02 });
        }
      );
    } else {
        // Use default if geolocation not supported
        setUserLocation({ lat: SAN_FRANCISCO_LAT, lng: SAN_FRANCISCO_LNG });
        setDriverLocation({ lat: SAN_FRANCISCO_LAT + 0.02, lng: SAN_FRANCISCO_LNG + 0.02 });
    }
  }, []);

  useEffect(() => {
    // Simulate driver movement towards user
    if (driverLocation && userLocation) {
        const interval = setInterval(() => {
            setDriverLocation((prev) => {
                if (!prev) return null;
                const latDiff = userLocation.lat - prev.lat;
                const lngDiff = userLocation.lng - prev.lng;

                // Stop moving if very close
                if (Math.abs(latDiff) < 0.0001 && Math.abs(lngDiff) < 0.0001) {
                    clearInterval(interval);
                    return prev;
                }

                return {
                    lat: prev.lat + latDiff * 0.1,
                    lng: prev.lng + lngDiff * 0.1,
                };
            });
        }, 2000);
        return () => clearInterval(interval);
    }
  }, [driverLocation, userLocation]);

  if (!isLoaded || !userLocation) {
    return <div className="flex items-center justify-center h-screen">Loading map and location...</div>;
  }
  
  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return (
        <div className="flex items-center justify-center h-screen text-center">
            <p className="text-red-500">
                Google Maps API key is missing. <br />
                Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env file.
            </p>
        </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-4rem)]">
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={userLocation}
        zoom={14}
        options={{
            disableDefaultUI: true,
            styles: [
                {
                    "featureType": "poi",
                    "stylers": [{ "visibility": "off" }]
                },
                {
                    "featureType": "transit",
                    "stylers": [{ "visibility": "off" }]
                }
            ]
        }}
      >
        {driverLocation && <Marker position={driverLocation} icon={{ url: '/car-marker.svg', scaledSize: new window.google.maps.Size(40, 40) }} />}
        {userLocation && <Marker position={userLocation} />}
      </GoogleMap>
      <Card className="absolute bottom-4 left-4 right-4 max-w-md mx-auto shadow-2xl">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center justify-between">
            <span>Your driver is on the way!</span>
            <span className="text-primary text-lg font-bold">3 min</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
               {driverAvatar && <AvatarImage src={driverAvatar.imageUrl} alt="Driver Avatar" data-ai-hint={driverAvatar.imageHint} />}
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex-grow">
              <p className="font-bold text-lg">John D.</p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span>4.9</span>
              </div>
               <div className="flex items-center gap-2 mt-1">
                <div className="bg-muted px-2 py-1 rounded-md text-sm font-semibold">
                    TESLA-XYZ
                </div>
                <p>White Tesla Model S</p>
            </div>
            </div>
            <Button variant="outline" size="lg">Contact</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
