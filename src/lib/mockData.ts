import { Bus, Stop } from '../lib/types';
import { Timestamp } from 'firebase/firestore';

export const MOCK_BUSES: Bus[] = [
  {
    id: 'bus_01',
    busNumber: '01',
    plateNumber: 'UP-60-A-1122',
    currentLocation: { lat: 25.7621, lng: 84.4712 }, // Near Bairia
    currentVillage: 'Bairia',
    nextStop: 'Daljeet Tola',
    status: 'on-road',
    lastUpdated: Timestamp.now(),
    capacity: 40,
    occupiedSeats: [1, 2, 5, 12, 18],
    routeId: 'route_ballia_bairia',
    driverId: 'driver_01',
    speed: 45,
    distanceRemaining: 3.2
  },
  {
    id: 'bus_12',
    busNumber: '12',
    plateNumber: 'UP-60-B-3344',
    currentLocation: { lat: 25.7450, lng: 84.4920 }, // Near Suramanpur
    currentVillage: 'Suramanpur',
    nextStop: 'Moon Chapra',
    status: 'on-road',
    lastUpdated: Timestamp.now(),
    capacity: 40,
    occupiedSeats: [10, 11, 22, 30],
    routeId: 'route_ballia_bairia',
    driverId: 'driver_02',
    speed: 38,
    distanceRemaining: 5.8
  },
  {
    id: 'bus_34',
    busNumber: '34',
    plateNumber: 'UP-60-C-5566',
    currentLocation: { lat: 25.7912, lng: 84.4010 }, // Near Reoti
    currentVillage: 'Reoti',
    nextStop: 'Lalganj',
    status: 'stopped',
    lastUpdated: Timestamp.now(),
    capacity: 40,
    occupiedSeats: Array.from({ length: 35 }, (_, i) => i + 1),
    routeId: 'route_ballia_bairia',
    driverId: 'driver_03',
    speed: 0,
    distanceRemaining: 0
  }
];

export const MOCK_STOPS: Stop[] = [
  { id: 's1', name: 'Bairia Bus Stand', location: { lat: 25.7621, lng: 84.4712 }, estimatedTimeOffset: 0, distanceFromStart: 0 },
  { id: 's2', name: 'Daljeet Tola', location: { lat: 25.7710, lng: 84.4550 }, estimatedTimeOffset: 10, distanceFromStart: 3.2 },
  { id: 's3', name: 'Suramanpur', location: { lat: 25.7450, lng: 84.4920 }, estimatedTimeOffset: 25, distanceFromStart: 7.5 },
  { id: 's4', name: 'Moon Chapra', location: { lat: 25.7520, lng: 84.5210 }, estimatedTimeOffset: 40, distanceFromStart: 11.8 },
  { id: 's5', name: 'Lalganj', location: { lat: 25.7850, lng: 84.4320 }, estimatedTimeOffset: 65, distanceFromStart: 18.4 },
  { id: 's6', name: 'Reoti', location: { lat: 25.7912, lng: 84.4010 }, estimatedTimeOffset: 80, distanceFromStart: 22.1 }
];
