export interface TravelPackage {
  id: number;
  name: string;
  destination: string;
  price: number;
  duration: string;
  description?: string;
  imageUrl?: string;
  category?: string;
  rating?: number;
}

export interface Booking {
  id: number;
  customerName: string;
  customerEmail: string;
  travelDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  travelPackage: TravelPackage;
}

export interface User {
  id?: number;
  username: string;
  password?: string;
  role?: string;
}

export interface AuthState {
  token: string | null;
  username: string | null;
  role: string | null;
}
