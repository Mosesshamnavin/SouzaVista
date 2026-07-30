import Link from 'next/link';
import { Bed, Bath, Square, MapPin } from 'lucide-react';

interface PropertyCardProps {
  property: {
    id: string;
    title: string;
    city: string;
    locality: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    area_sqft: number;
    property_type: string;
    listing_type: string;
    images?: string[];
  };
}

export default function PropertyCard({ property }: PropertyCardProps) {
  // Use a placeholder if no images are provided
  const imageUrl = property.images && property.images.length > 0 
    ? `http://localhost:5000/uploads/${property.images[0]}`
    : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1073&q=80';

  // Format currency (Indian Rupee style)
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <Link href={`/properties/${property.id}`} className="group block h-full">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col">
        {/* Image Container */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden">
          <img 
            src={imageUrl} 
            alt={property.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
              For {property.listing_type}
            </span>
            <span className="bg-gray-900/80 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm capitalize">
              {property.property_type}
            </span>
          </div>
        </div>

        {/* Content Container */}
        <div className="p-5 flex flex-col flex-grow">
          <div className="mb-2">
            <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {property.title}
            </h3>
            <p className="flex items-center text-gray-500 text-sm mt-1">
              <MapPin className="h-4 w-4 mr-1 text-gray-400" />
              <span className="line-clamp-1">{property.locality}, {property.city}</span>
            </p>
          </div>

          <div className="mt-auto">
            <div className="text-2xl font-bold text-blue-600 mb-4">
              {formattedPrice}
              {property.listing_type === 'rent' && <span className="text-sm font-normal text-gray-500">/mo</span>}
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-4">
              <div className="flex items-center text-gray-600 text-sm">
                <Bed className="h-4 w-4 mr-1 text-gray-400" />
                <span>{property.bedrooms} Beds</span>
              </div>
              <div className="flex items-center text-gray-600 text-sm border-l border-gray-100 pl-2">
                <Bath className="h-4 w-4 mr-1 text-gray-400" />
                <span>{property.bathrooms} Baths</span>
              </div>
              <div className="flex items-center text-gray-600 text-sm border-l border-gray-100 pl-2">
                <Square className="h-4 w-4 mr-1 text-gray-400" />
                <span>{property.area_sqft} sqft</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
