import { Timestamp } from 'firebase/firestore';

export type UserRole = 'passenger' | 'driver' | 'admin';

export interface Location {
  lat: number;
  lng: number;
}

export interface Stop {
  id: string;
  name: string;
  location: Location;
  estimatedTimeOffset: number; // minutes from start
  distanceFromStart: number; // km from start
}

export interface Bus {
  id: string;
  busNumber: string; // "01", "12", etc
  plateNumber: string;
  currentLocation: Location;
  currentVillage: string;
  nextStop: string;
  status: 'on-road' | 'stopped' | 'delayed' | 'arriving' | 'cancelled';
  lastUpdated: Timestamp;
  capacity: number;
  occupiedSeats: number[];
  routeId: string;
  driverId: string;
  speed: number;
  distanceRemaining: number;
}

export interface Booking {
  id?: string;
  userId: string;
  busId: string;
  seatNumber: number;
  from: string;
  to: string;
  timestamp: Timestamp;
  pnr: string;
  qrCode?: string;
  status: 'confirmed' | 'cancelled';
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  photoURL?: string;
  language: 'hi' | 'en';
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  method: string;
  timestamp: Timestamp;
  bookingId?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'booking' | 'alert' | 'promo';
  read: boolean;
  timestamp: Timestamp;
}

export interface DriverDetail extends UserProfile {
  licenseNumber: string;
  experience: number;
  rating: number;
  assignedBusId?: string;
  isOnline: boolean;
}

export interface BusRoute {
  id: string;
  name: string; // e.g. "Ballia - Bairia"
  stops: Stop[];
  totalDistance: number;
  estimatedDuration: number;
}
