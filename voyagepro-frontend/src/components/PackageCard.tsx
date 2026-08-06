import React from 'react';
import { MapPin, Clock, Star, ArrowRight, Edit, Trash2 } from 'lucide-react';
import { TravelPackage } from '../types';

interface PackageCardProps {
  pkg: TravelPackage;
  onBook: (pkg: TravelPackage) => void;
  isAdmin?: boolean;
  onEdit?: (pkg: TravelPackage) => void;
  onDelete?: (pkgId: number) => void;
}

export const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  onBook,
  isAdmin = false,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col group">
      {/* Package Image & Badge */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={pkg.imageUrl || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'}
          alt={pkg.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-slate-800 shadow-xs">
          {pkg.category || 'Travel Package'}
        </div>
        {pkg.rating && (
          <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-amber-400 px-2.5 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>{pkg.rating}</span>
          </div>
        )}
      </div>

      {/* Package Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-1 text-slate-500 text-xs mb-1 font-medium">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{pkg.destination}</span>
          </div>

          <h3 className="text-lg font-bold font-serif text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {pkg.name}
          </h3>

          <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {pkg.description || 'Enjoy a curated journey with premium accommodations, guided tours, and unforgettable scenery.'}
          </p>
        </div>

        {/* Footer info & Actions */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center space-x-1 text-xs text-slate-500 mb-0.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{pkg.duration}</span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              ${pkg.price.toLocaleString()} <span className="text-xs font-normal text-slate-500">/ person</span>
            </div>
          </div>

          {isAdmin ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onEdit && onEdit(pkg)}
                className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit Package"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete && onDelete(pkg.id)}
                className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Package"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onBook(pkg)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all hover:translate-x-0.5"
            >
              <span>Book Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
