import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PackageCard } from './components/PackageCard';
import { BookingModal } from './components/BookingModal';
import { BookingsList } from './components/BookingsList';
import { AdminPackageModal } from './components/AdminPackageModal';
import { AuthModal } from './components/AuthModal';
import { TravelPackage, Booking, AuthState } from './types';
import { Search, Compass, SlidersHorizontal, PlusCircle, Check, ArrowUpDown, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'packages' | 'bookings' | 'admin'>('packages');
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc'>('recommended');

  // Modals state
  const [selectedPkgForBooking, setSelectedPkgForBooking] = useState<TravelPackage | null>(null);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [pkgToEdit, setPkgToEdit] = useState<TravelPackage | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Auth State
  const [authState, setAuthState] = useState<AuthState>({
    token: null,
    username: null,
    role: null,
  });

  // Load auth state from localStorage on startup
  useEffect(() => {
    const token = localStorage.getItem('voyagepro_token');
    const username = localStorage.getItem('voyagepro_username');
    const role = localStorage.getItem('voyagepro_role');

    if (token && username) {
      setAuthState({ token, username, role });
    }
  }, []);

  // Fetch Packages
  const fetchPackages = async () => {
    setLoadingPackages(true);
    try {
      const res = await fetch('/api/packages');
      if (res.ok) {
        const data = await res.json();
        setPackages(data);
      }
    } catch (err) {
      console.error('Failed to fetch packages:', err);
    } finally {
      setLoadingPackages(false);
    }
  };

  // Fetch Bookings
  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchPackages();
    fetchBookings();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('voyagepro_token');
    localStorage.removeItem('voyagepro_username');
    localStorage.removeItem('voyagepro_role');
    setAuthState({ token: null, username: null, role: null });
    if (activeTab === 'admin') {
      setActiveTab('packages');
    }
  };

  const handleLoginSuccess = (token: string, username: string, role: string) => {
    setAuthState({ token, username, role });
  };

  // Cancel Booking handler
  const handleCancelBooking = async (bookingId: number) => {
    try {
      const res = await fetch(`/api/bookings/cancel/${bookingId}`, {
        method: 'PUT',
      });
      if (res.ok) {
        fetchBookings();
      }
    } catch (err) {
      console.error('Failed to cancel booking:', err);
    }
  };

  // Delete Booking handler
  const handleDeleteBooking = async (bookingId: number) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchBookings();
      }
    } catch (err) {
      console.error('Failed to delete booking:', err);
    }
  };

  // Delete Package handler
  const handleDeletePackage = async (packageId: number) => {
    if (!confirm('Are you sure you want to delete this travel package?')) return;
    try {
      const res = await fetch(`/api/packages/${packageId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchPackages();
      }
    } catch (err) {
      console.error('Failed to delete package:', err);
    }
  };

  // Categories extraction
  const categories = ['ALL', ...Array.from(new Set(packages.map((p) => p.category).filter(Boolean)))];

  // Filtered & Sorted packages
  const filteredPackages = packages
    .filter((pkg) => {
      const matchesSearch =
        pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (pkg.description && pkg.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat = selectedCategory === 'ALL' || pkg.category === selectedCategory;

      return matchesSearch && matchesCat;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0; // recommended / default
    });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        authState={authState}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={handleLogout}
        onOpenAddPackage={() => {
          setPkgToEdit(null);
          setShowAdminModal(true);
        }}
        bookingsCount={bookings.length}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* VIEW 1: Travel Packages Explorer */}
        {activeTab === 'packages' && (
          <div className="space-y-8">
            {/* Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white p-8 sm:p-12 shadow-xl">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
                style={{
                  backgroundImage: `url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80')`,
                }}
              />
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-blue-500/20 border border-blue-400/30 backdrop-blur-md rounded-full text-xs font-semibold text-blue-300">
                  <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                  <span>VoyagePro Luxury Destinations</span>
                </span>
                <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight leading-tight">
                  Crafting Unforgettable Journeys Across The World.
                </h1>
                <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
                  Browse curated travel packages, reserve luxury accommodations, and manage your bookings seamlessly with VoyagePro.
                </p>

                {/* Hero Search Box */}
                <div className="pt-2">
                  <div className="bg-white/95 backdrop-blur-md p-2 rounded-2xl shadow-lg flex items-center space-x-2 border border-white/20 max-w-lg">
                    <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search Paris, Bali, Safari, Japan..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-transparent px-2 py-2 text-sm text-slate-900 focus:outline-none placeholder:text-slate-400"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Filter & Sort Bar */}
            <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Category Pills */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={String(cat)}
                    onClick={() => setSelectedCategory(String(cat))}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center space-x-2 self-end sm:self-auto shrink-0">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 py-2 px-3 rounded-xl focus:outline-none"
                >
                  <option value="recommended">Featured First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Package Grid */}
            {loadingPackages ? (
              <div className="py-16 text-center text-slate-400">
                <Compass className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
                <p className="text-xs font-medium">Loading travel packages...</p>
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto my-8">
                <Compass className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">No Packages Found</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Try adjusting your search keywords or category filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPackages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    onBook={(selected) => setSelectedPkgForBooking(selected)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: Customer Bookings View */}
        {activeTab === 'bookings' && (
          <BookingsList
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onDeleteBooking={handleDeleteBooking}
            onRefresh={fetchBookings}
            loading={loadingBookings}
          />
        )}

        {/* VIEW 3: Admin Management Portal */}
        {activeTab === 'admin' && authState.role === 'ADMIN' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold font-serif text-slate-900">
                  Admin Travel Inventory
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Create, edit, or remove travel packages offered on VoyagePro.
                </p>
              </div>

              <button
                onClick={() => {
                  setPkgToEdit(null);
                  setShowAdminModal(true);
                }}
                className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Package</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  isAdmin={true}
                  onBook={() => {}}
                  onEdit={(p) => {
                    setPkgToEdit(p);
                    setShowAdminModal(true);
                  }}
                  onDelete={handleDeletePackage}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Compass className="w-4 h-4 text-blue-600" />
            <span className="font-bold text-slate-800 font-serif">VoyagePro Travel Systems</span>
            <span>© 2026</span>
          </div>
          <p className="text-slate-400">
            Powered by Spring Boot API spec & Node.js Cloud Engine
          </p>
        </div>
      </footer>

      {/* MODAL 1: Booking Modal */}
      {selectedPkgForBooking && (
        <BookingModal
          pkg={selectedPkgForBooking}
          onClose={() => setSelectedPkgForBooking(null)}
          onBookingSuccess={() => {
            fetchBookings();
            setActiveTab('bookings');
          }}
          defaultCustomerEmail={authState.username ? `${authState.username}@example.com` : ''}
          defaultCustomerName={authState.username || ''}
        />
      )}

      {/* MODAL 2: Admin Package Modal */}
      {showAdminModal && (
        <AdminPackageModal
          pkgToEdit={pkgToEdit}
          onClose={() => {
            setShowAdminModal(false);
            setPkgToEdit(null);
          }}
          onSaveSuccess={() => {
            fetchPackages();
          }}
        />
      )}

      {/* MODAL 3: Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
    </div>
  );
}
