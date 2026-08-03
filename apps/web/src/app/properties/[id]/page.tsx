import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Bed, Bath, Square, ChevronLeft } from 'lucide-react';
import PropertyGallery from './PropertyGallery';
import PropertyContact from './PropertyContact';
import PropertyCard from '@/components/PropertyCard';

interface PropertyImage {
  url: string;
  is_primary: boolean;
}

interface Property {
  id: string;
  title: string;
  description: string;
  city: string;
  locality: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  property_type: string;
  listing_type: string;
  status: string;
  created_at: string;
  owner_id: string;
  images?: PropertyImage[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function getProperty(id: string): Promise<Property | null> {
  try {
    const res = await fetch(`${API_URL}/properties/${id}`, {
      next: { revalidate: 60 } // Revalidate every minute
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.error('Failed to fetch property', error);
    return null;
  }
}

async function getSimilarProperties(id: string): Promise<Property[]> {
  try {
    const res = await fetch(`${API_URL}/properties/${id}/similar`, {
      next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error('Failed to fetch similar properties', error);
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const property = await getProperty(resolvedParams.id);
  
  if (!property) {
    return {
      title: 'Property Not Found - SouzaVista',
      description: 'The property you are looking for does not exist.',
    };
  }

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

  const imageIndex = property.id 
    ? parseInt(property.id.replace(/\D/g, '').slice(-4) || '0', 10) % DUMMY_IMAGES.length 
    : 0;

  const fallbackImage = DUMMY_IMAGES[imageIndex];

  const primaryImage = property.images?.find(img => img.is_primary) || property.images?.[0];
  const ogImage = primaryImage 
    ? (primaryImage.url.startsWith('http') ? primaryImage.url : `http://localhost:5000${primaryImage.url}`)
    : fallbackImage;

  return {
    title: `${property.title} | SouzaVista`,
    description: property.description.substring(0, 160),
    openGraph: {
      title: property.title,
      description: property.description.substring(0, 160),
      images: [
        {
          url: ogImage,
          width: 800,
          height: 600,
          alt: property.title,
        }
      ],
    },
  };
}

export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  // Fetch property and similar properties in parallel
  const [property, similarProperties] = await Promise.all([
    getProperty(resolvedParams.id),
    getSimilarProperties(resolvedParams.id)
  ]);

  if (!property) {
    notFound();
  }

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <div className="pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <Link 
        href="/properties"
        className="inline-flex text-gray-500 hover:text-gray-900 mb-6 items-center transition-colors"
      >
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Images & Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Image Gallery Client Component */}
          <PropertyGallery 
            propertyId={property.id}
            title={property.title}
            listingType={property.listing_type}
            propertyType={property.property_type}
            images={property.images || []}
          />

          {/* Header Info (Mobile) */}
          <div className="lg:hidden">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{property.title}</h1>
            <p className="flex items-center text-gray-600 mb-4 text-lg">
              <MapPin className="h-5 w-5 mr-1 text-blue-600" />
              {property.locality}, {property.city}
            </p>
            <div className="text-3xl font-bold text-blue-600">
              {formattedPrice}
              {property.listing_type === 'rent' && <span className="text-lg font-normal text-gray-500">/mo</span>}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">About this property</h2>
            <div className="prose prose-blue max-w-none text-gray-600 whitespace-pre-wrap">
              {property.description}
            </div>
          </div>
        </div>

        {/* Right Column - Sticky Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            
            {/* Price & Primary Details Card */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <div className="hidden lg:block mb-6 pb-6 border-b border-gray-100">
                <h1 className="text-2xl font-bold text-gray-900 mb-2 line-clamp-2">{property.title}</h1>
                <p className="flex items-center text-gray-600 text-sm">
                  <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                  {property.locality}, {property.city}
                </p>
              </div>

              <div className="hidden lg:block mb-6">
                <div className="text-3xl font-bold text-blue-600">
                  {formattedPrice}
                  {property.listing_type === 'rent' && <span className="text-base font-normal text-gray-500">/mo</span>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <Bed className="h-6 w-6 mx-auto mb-1 text-gray-700" />
                  <span className="block text-lg font-bold text-gray-900">{property.bedrooms}</span>
                  <span className="block text-xs text-gray-500 uppercase tracking-wider">Beds</span>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <Bath className="h-6 w-6 mx-auto mb-1 text-gray-700" />
                  <span className="block text-lg font-bold text-gray-900">{property.bathrooms}</span>
                  <span className="block text-xs text-gray-500 uppercase tracking-wider">Baths</span>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <Square className="h-6 w-6 mx-auto mb-1 text-gray-700" />
                  <span className="block text-lg font-bold text-gray-900">{property.area_sqft}</span>
                  <span className="block text-xs text-gray-500 uppercase tracking-wider">Sq.Ft</span>
                </div>
              </div>

              <PropertyContact 
                propertyId={property.id}
                propertyTitle={property.title}
                ownerId={property.owner_id}
              />
            </div>

            {/* Quick Summary Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4">Property Summary</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-gray-500">Property Type</span>
                  <span className="font-medium text-gray-900 capitalize">{property.property_type}</span>
                </li>
                <li className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-gray-500">Listing Status</span>
                  <span className="font-medium text-green-600 capitalize">{property.status}</span>
                </li>
                <li className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-gray-500">Listed On</span>
                  <span className="font-medium text-gray-900">
                    {new Date(property.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </li>
                <li className="flex justify-between pt-1">
                  <span className="text-gray-500">Property ID</span>
                  <span className="font-medium text-gray-900 text-xs truncate max-w-[120px]" title={property.id}>
                    {property.id.split('-')[0]}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Properties Section */}
      {similarProperties.length > 0 && (
        <div className="mt-16 border-t border-gray-200 pt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Similar Properties</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {similarProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop as any} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
