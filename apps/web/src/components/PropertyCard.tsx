'use client';

import Link from 'next/link';
import { Bed, Bath, Square, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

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
  primary_image_url?: string;
  };
}

export default function PropertyCard({ property }: PropertyCardProps) {
  // List of beautiful real-estate placeholder images
  const DUMMY_IMAGES = [
    'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1073&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1075&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixlib=rb-4.0.3&auto=format&fit=crop&w=1065&q=80',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1600566752355-35792bedcfea?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
  ];

  // Deterministically select an image based on the property ID
  const imageIndex = property.id 
    ? parseInt(property.id.replace(/\D/g, '').slice(-4) || '0', 10) % DUMMY_IMAGES.length 
    : 0;

  const fallbackImage = DUMMY_IMAGES[imageIndex];

  const imageUrl = property.primary_image_url 
    ? (property.primary_image_url.startsWith('http') ? property.primary_image_url : `http://localhost:5000${property.primary_image_url}`)
    : fallbackImage;

  // Format currency (Indian Rupee style)
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <Link href={`/properties/${property.id}`} className="block h-full perspective-1000">
      <motion.div 
        whileHover={{ y: -8, scale: 1.01 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-blue-900/5 transition-shadow duration-300 h-full flex flex-col group"
      >
        {/* Image Container */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden">
          <motion.img 
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4 }}
            src={imageUrl} 
            alt={property.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="bg-white/90 backdrop-blur-md text-blue-900 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm border border-white/20">
              For {property.listing_type}
            </span>
            <span className="bg-gray-900/70 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-sm capitalize border border-white/10">
              {property.property_type}
            </span>
          </div>
        </div>

        {/* Content Container */}
        <div className="p-5 flex flex-col flex-grow bg-white z-10 relative">
          <div className="mb-2">
            <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors duration-200">
              {property.title}
            </h3>
            <p className="flex items-center text-gray-500 text-sm mt-1.5 font-medium">
              <MapPin className="h-4 w-4 mr-1 text-blue-500" />
              <span className="line-clamp-1">{property.locality}, {property.city}</span>
            </p>
          </div>

          <div className="mt-auto">
            <div className="text-2xl font-extrabold text-gray-900 mb-4 tracking-tight">
              {formattedPrice}
              {property.listing_type === 'rent' && <span className="text-sm font-medium text-gray-500 ml-1">/mo</span>}
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-4">
              <div className="flex items-center text-gray-600 text-sm font-medium">
                <Bed className="h-4 w-4 mr-1.5 text-gray-400" />
                <span>{property.bedrooms} Beds</span>
              </div>
              <div className="flex items-center text-gray-600 text-sm font-medium border-l border-gray-100 pl-2">
                <Bath className="h-4 w-4 mr-1.5 text-gray-400" />
                <span>{property.bathrooms} Baths</span>
              </div>
              <div className="flex items-center text-gray-600 text-sm font-medium border-l border-gray-100 pl-2">
                <Square className="h-4 w-4 mr-1.5 text-gray-400" />
                <span>{property.area_sqft} sqft</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
