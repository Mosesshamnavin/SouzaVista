'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Bed, Bath, Square, ChevronLeft, Image as ImageIcon, Loader2, MessageCircle } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/context/AuthContext';
import InquiryModal from '@/components/InquiryModal';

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
  images?: { url: string; is_primary: boolean }[];
}

export default function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Use React.use() to unwrap the params Promise as required by Next.js 15+ App Router
  const resolvedParams = use(params);
  const router = useRouter();
  const { user } = useAuth();
  
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [activeImage, setActiveImage] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setIsLoading(true);
        const response = await apiClient.get<any>(`/properties/${resolvedParams.id}`);
        const data = response.data.data;
        setProperty(data);
        
        if (data.images && data.images.length > 0) {
          // Sort to find primary, fallback to first
          const primary = data.images.find((img: any) => img.is_primary) || data.images[0];
          setActiveImage(`http://localhost:5000${primary.url}`);
        } else {
          setActiveImage('https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1073&q=80');
        }
      } catch (err: any) {
        setError(err.message || 'Property not found');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProperty();
  }, [resolvedParams.id]);

  const handleContactClick = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Property not found'}</h2>
        <button 
          onClick={() => router.back()}
          className="text-blue-600 hover:underline flex items-center justify-center mx-auto"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to listings
        </button>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(property.price);

  const isOwner = user?.id === property.owner_id;

  return (
    <div className="pb-16">
      <button 
        onClick={() => router.back()}
        className="text-gray-500 hover:text-gray-900 mb-6 flex items-center transition-colors"
      >
        <ChevronLeft className="h-4 w-4 mr-1" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Images & Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Image */}
          <div className="bg-gray-100 rounded-2xl overflow-hidden aspect-video relative border border-gray-200 shadow-sm">
            <img 
              src={activeImage} 
              alt={property.title} 
              className="w-full h-full object-cover"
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

          {/* Thumbnail Gallery */}
          {property.images && property.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {property.images.map((img, idx) => {
                const url = `http://localhost:5000${img.url}`;
                return (
                  <button 
                    key={idx}
                    onClick={() => setActiveImage(url)}
                    className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border-2 transition-all ${
                      activeImage === url ? 'border-blue-600 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}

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

              {isOwner ? (
                <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-center border border-blue-100">
                  <p className="font-medium">This is your property</p>
                  <p className="text-sm mt-1 text-blue-600">Check your dashboard for leads.</p>
                </div>
              ) : (
                <button 
                  onClick={handleContactClick}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-lg"
                >
                  <MessageCircle className="h-5 w-5" />
                  Contact Owner
                </button>
              )}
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

      <InquiryModal 
        propertyId={property.id} 
        propertyTitle={property.title}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
