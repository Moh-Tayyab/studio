
'use client';

import { useEffect, useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { Car, Clock, Star, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

// Default to a location in Karachi if geolocation is not available
const KARACHI_LAT = 24.8607;
const KARACHI_LNG = 67.0011;

const mapStyles = [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    {
      featureType: "administrative.locality",
      elementType: "labels.text.fill",
      stylers: [{ color: "#d59563" }],
    },
    {
      featureType: "poi",
      elementType: "labels.text.fill",
      stylers: [{ color: "#d59563" }],
    },
    {
      featureType: "poi.park",
      elementType: "geometry",
      stylers: [{ color: "#263c3f" }],
    },
    {
      featureType: "poi.park",
      elementType: "labels.text.fill",
      stylers: [{ color: "#6b9a76" }],
    },
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#38414e" }],
    },
    {
      featureType: "road",
      elementType: "geometry.stroke",
      stylers: [{ color: "#212a37" }],
    },
    {
      featureType: "road",
      elementType: "labels.text.fill",
      stylers: [{ color: "#9ca5b3" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry",
      stylers: [{ color: "#746855" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry.stroke",
      stylers: [{ color: "#1f2835" }],
    },
    {
      featureType: "road.highway",
      elementType: "labels.text.fill",
      stylers: [{ color: "#f3d19c" }],
    },
    {
      featureType: "transit",
      elementType: "geometry",
      stylers: [{ color: "#2f3948" }],
    },
    {
      featureType: "transit.station",
      elementType: "labels.text.fill",
      stylers: [{ color: "#d59563" }],
    },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#17263c" }],
    },
    {
      featureType: "water",
      elementType: "labels.text.fill",
      stylers: [{ color: "#515c6d" }],
    },
    {
      featureType: "water",
      elementType: "labels.text.stroke",
      stylers: [{ color: "#17263c" }],
    },
     {
        "featureType": "poi",
        "stylers": [{ "visibility": "off" }]
    },
    {
        "featureType": "transit",
        "stylers": [{ "visibility": "off" }]
    }
];


export default function RideStatusPage({ params }: { params: { id: string } }) {
  const [driverLocation, setDriverLocation] = useState<{lat: number, lng: number} | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: KARACHI_LAT, lng: KARACHI_LNG });

  const driverAvatar = PlaceHolderImages.find((img) => img.id === 'driver-avatar');

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  useEffect(() => {
    let watchId: number;

    const handleSuccess = (position: GeolocationPosition) => {
        const userPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
        };
        setUserLocation(userPos);
        setMapCenter(userPos);

        // For demo, initialize driver's location once user's location is known
        if (!driverLocation) {
            setDriverLocation({
                lat: userPos.lat + 0.02,
                lng: userPos.lng + 0.02,
            });
        }
    };

    const handleError = () => {
        console.warn('Could not get user location. Defaulting to Karachi.');
        if (!userLocation) { // Only set default if no location is set
            const defaultPos = { lat: KARACHI_LAT, lng: KARACHI_LNG };
            setUserLocation(defaultPos);
            setMapCenter(defaultPos);
            setDriverLocation({ lat: KARACHI_LAT + 0.02, lng: KARACHI_LNG + 0.02 });
        }
    };

    if (navigator.geolocation) {
        // Use watchPosition to get continuous updates
        watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0,
        });
    } else {
        handleError();
    }
    
    // Cleanup function to stop watching when the component unmounts
    return () => {
        if (watchId) {
            navigator.geolocation.clearWatch(watchId);
        }
    };
  }, [driverLocation, userLocation]); // Rerun if driverLocation changes to initialize if needed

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

  if (!isLoaded) {
    return <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-lg font-semibold">Loading Map...</p>
            <p className="text-muted-foreground">Please wait a moment...</p>
        </div>
    </div>;
  }
  
  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return (
        <div className="flex items-center justify-center h-screen text-center p-4">
            <div className="bg-destructive/10 border border-destructive/30 text-destructive p-6 rounded-lg max-w-md">
                <h2 className="text-xl font-bold mb-2">Google Maps API Key Missing</h2>
                <p>
                    Please add your Google Maps API key to the <code className="bg-destructive/20 px-1.5 py-1 rounded-sm text-sm">.env</code> file to display the map.
                </p>
            </div>
        </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-4rem)]">
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={mapCenter}
        zoom={14}
        options={{
            disableDefaultUI: true,
            styles: mapStyles,
        }}
      >
        {driverLocation && <Marker position={driverLocation} icon={{ url: '/car-marker.svg', scaledSize: new window.google.maps.Size(40, 40) }} />}
        {userLocation && <Marker position={userLocation} />}
      </GoogleMap>
      <Card className="absolute bottom-4 left-4 right-4 max-w-lg mx-auto shadow-2xl bg-card/80 backdrop-blur-xl border-t">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center justify-between">
            <span className="font-bold text-xl">Your driver is on the way!</span>
            <div className="flex items-center gap-2 bg-primary/10 text-primary font-bold text-lg px-3 py-1.5 rounded-lg">
                <Clock className="w-5 h-5"/>
                <span>3 min</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary/50">
               {driverAvatar && <AvatarImage src={driverAvatar.imageUrl} alt="Driver Avatar" data-ai-hint={driverAvatar.imageHint} />}
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex-grow">
              <p className="font-bold text-lg">John D.</p>
              <div className="flex items-center gap-1 text-sm text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-bold">4.9</span>
                <span className="text-muted-foreground">(128 reviews)</span>
              </div>
               <div className="flex items-center gap-2 mt-1">
                <div className="bg-muted px-2 py-1 rounded-md text-sm font-semibold">
                    TESLA-XYZ
                </div>
                <p className="text-muted-foreground">White Tesla Model S</p>
            </div>
            </div>
            <Button variant="outline" size="lg" className="h-12 text-base">Contact</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    