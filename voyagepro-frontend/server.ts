import express from 'express';
import cors from 'cors';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'voyagepro_secret_jwt_key_2026';

app.use(cors());
app.use(express.json());

// In-memory data store seeded with realistic data
interface TravelPackage {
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

interface Booking {
  id: number;
  customerName: string;
  customerEmail: string;
  travelDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  travelPackage: TravelPackage;
}

interface User {
  id: number;
  username: string;
  password?: string;
  role: string;
}

let packageIdCounter = 7;
let packagesStore: TravelPackage[] = [
  {
    id: 1,
    name: 'Parisian Elegance & Loire Valley',
    destination: 'Paris, France',
    price: 1899,
    duration: '7 Days / 6 Nights',
    description: 'Experience romantic Paris, the Eiffel Tower, Louvre museum tours, and fine wine tasting across the Loire Valley.',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    category: 'Luxury & Culture',
    rating: 4.9
  },
  {
    id: 2,
    name: 'Tropical Bali Coastal Retreat',
    destination: 'Ubud & Seminyak, Bali',
    price: 1250,
    duration: '8 Days / 7 Nights',
    description: 'Immerse in lush rice terraces, sacred monkey forests, beachside luxury resorts, and authentic Balinese spa treatments.',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    category: 'Beach & Wellness',
    rating: 4.8
  },
  {
    id: 3,
    name: 'Swiss Alpine Wonderland Excursion',
    destination: 'Interlaken & Zermatt, Switzerland',
    price: 2450,
    duration: '6 Days / 5 Nights',
    description: 'Ride scenic mountain railways, marvel at the Matterhorn peak, experience glacier walks, and stay in cozy chalets.',
    imageUrl: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80',
    category: 'Adventure & Mountains',
    rating: 5.0
  },
  {
    id: 4,
    name: 'Kyoto Heritage & Tokyo Modern Explorer',
    destination: 'Kyoto & Tokyo, Japan',
    price: 2100,
    duration: '9 Days / 8 Nights',
    description: 'Discover ancient shrines, traditional tea ceremonies, cherry blossoms, and high-tech urban energy in Shinjuku.',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
    category: 'Cultural Discovery',
    rating: 4.9
  },
  {
    id: 5,
    name: 'Amalfi Coast Luxury Sunset Escape',
    destination: 'Positano & Capri, Italy',
    price: 2299,
    duration: '7 Days / 6 Nights',
    description: 'Cruise past cliffside pastel towns, savor fresh seafood along Sorrento beaches, and explore Capri sea caves.',
    imageUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80',
    category: 'Luxury & Beach',
    rating: 4.9
  },
  {
    id: 6,
    name: 'Serengeti Wildlife Safari Experience',
    destination: 'Serengeti & Ngorongoro, Tanzania',
    price: 3100,
    duration: '7 Days / 6 Nights',
    description: 'Witness the Great Migration, luxury tented safari camps, night game drives, and breathtaking African sunsets.',
    imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80',
    category: 'Wildlife & Nature',
    rating: 4.95
  }
];

let bookingIdCounter = 3;
let bookingsStore: Booking[] = [
  {
    id: 1,
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah.j@example.com',
    travelDate: '2026-09-15',
    status: 'CONFIRMED',
    travelPackage: packagesStore[0]
  },
  {
    id: 2,
    customerName: 'David Miller',
    customerEmail: 'david.m@example.com',
    travelDate: '2026-10-01',
    status: 'PENDING',
    travelPackage: packagesStore[1]
  }
];

let userIdCounter = 2;
let usersStore: User[] = [
  {
    id: 1,
    username: 'admin',
    password: 'password123',
    role: 'ADMIN'
  }
];

// -------------------------------------------------------------
// AUTH CONTROLLER ROUTES (/api/auth)
// -------------------------------------------------------------

app.post('/api/auth/register', (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) {
    return res.status(400).send('Username and password are required');
  }

  const existing = usersStore.find(u => u.username === username);
  if (existing) {
    return res.status(400).send('User already exists');
  }

  const newUser: User = {
    id: userIdCounter++,
    username,
    password,
    role: role || 'USER'
  };
  usersStore.push(newUser);
  res.send('User registered successfully');
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  const existingUser = usersStore.find(u => u.username === username);
  if (!existingUser) {
    return res.send('User not found');
  }

  if (existingUser.password !== password) {
    return res.send('Invalid password');
  }

  const token = jwt.sign(
    { username: existingUser.username, role: existingUser.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.send(token);
});

// -------------------------------------------------------------
// TRAVEL PACKAGE CONTROLLER ROUTES (/api/packages)
// -------------------------------------------------------------

app.get('/api/packages', (req, res) => {
  res.json(packagesStore);
});

app.get('/api/packages/:id', (req, res) => {
  const id = Number(req.params.id);
  const pkg = packagesStore.find(p => p.id === id);
  if (!pkg) {
    return res.status(404).json({ message: 'Package not found' });
  }
  res.json(pkg);
});

app.post('/api/packages', (req, res) => {
  const { name, destination, price, duration, description, imageUrl, category } = req.body;
  const newPackage: TravelPackage = {
    id: packageIdCounter++,
    name: name || 'New Destination Package',
    destination: destination || 'Global',
    price: Number(price) || 999,
    duration: duration || '5 Days',
    description: description || 'Exciting travel destination package.',
    imageUrl: imageUrl || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
    category: category || 'General',
    rating: 4.8
  };
  packagesStore.push(newPackage);
  res.status(201).json(newPackage);
});

app.put('/api/packages/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = packagesStore.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Package not found' });
  }

  packagesStore[index] = {
    ...packagesStore[index],
    ...req.body,
    id // keep original ID
  };

  res.json(packagesStore[index]);
});

app.delete('/api/packages/:id', (req, res) => {
  const id = Number(req.params.id);
  packagesStore = packagesStore.filter(p => p.id !== id);
  res.send('Package deleted successfully');
});

// -------------------------------------------------------------
// BOOKING CONTROLLER ROUTES (/api/bookings)
// -------------------------------------------------------------

app.get('/api/bookings', (req, res) => {
  const { email, status } = req.query;

  let filtered = [...bookingsStore];

  if (email && typeof email === 'string') {
    filtered = filtered.filter(b => b.customerEmail.toLowerCase() === email.toLowerCase());
  }

  if (status && typeof status === 'string') {
    filtered = filtered.filter(b => b.status.toUpperCase() === status.toUpperCase());
  }

  res.json(filtered);
});

app.get('/api/bookings/:id', (req, res) => {
  const id = Number(req.params.id);
  const booking = bookingsStore.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  res.json(booking);
});

app.post('/api/bookings', (req, res) => {
  const { customerName, customerEmail, travelDate, travelPackage, packageId } = req.body;

  if (!customerName || !customerEmail || !travelDate) {
    return res.status(400).json({ message: 'Customer name, email, and travel date are required' });
  }

  let pkg: TravelPackage | undefined;
  if (travelPackage && travelPackage.id) {
    pkg = packagesStore.find(p => p.id === Number(travelPackage.id));
  } else if (packageId) {
    pkg = packagesStore.find(p => p.id === Number(packageId));
  }

  if (!pkg) {
    pkg = packagesStore[0]; // fallback
  }

  const newBooking: Booking = {
    id: bookingIdCounter++,
    customerName,
    customerEmail,
    travelDate,
    status: 'CONFIRMED',
    travelPackage: pkg
  };

  bookingsStore.unshift(newBooking);
  res.status(201).json(newBooking);
});

app.put('/api/bookings/cancel/:id', (req, res) => {
  const id = Number(req.params.id);
  const booking = bookingsStore.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  booking.status = 'CANCELLED';
  res.json(booking);
});

app.delete('/api/bookings/:id', (req, res) => {
  const id = Number(req.params.id);
  bookingsStore = bookingsStore.filter(b => b.id !== id);
  res.send('Booking deleted successfully');
});

// -------------------------------------------------------------
// VITE MIDDLEWARE / PRODUCTION STATIC SERVING
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VoyagePro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
