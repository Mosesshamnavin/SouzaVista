'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Search, Filter, Loader2, ChevronUp, ChevronDown } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import PropertyCard from '@/components/PropertyCard';

interface Property {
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
}

import { Suspense } from 'react';
import CustomSelect from '@/components/CustomSelect';

function PropertiesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [properties, setProperties] = useState<Property[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('property_type') || '');
  const [listingType, setListingType] = useState(searchParams.get('listing_type') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const fetchProperties = useCallback(async (isLoadMore = false, cursorOverride?: string | null) => {
    try {
      if (isLoadMore) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      // Build query string
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (city) params.append('city', city);
      if (propertyType) params.append('property_type', propertyType);
      if (listingType) params.append('listing_type', listingType);
      if (minPrice) params.append('min_price', minPrice);
      if (sort) params.append('sort', sort);
      if (isLoadMore && cursorOverride) params.append('cursor', cursorOverride);

      const response = await apiClient.get<any>(`/properties?${params.toString()}`);
      
      const resultData = response.data.data; // This is the payload from sendSuccess
      
      if (isLoadMore) {
        setProperties(prev => [...prev, ...resultData.data]);
      } else {
        setProperties(resultData.data);
      }
      
      setNextCursor(resultData.next_cursor);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch properties');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [searchTerm, city, propertyType, listingType, minPrice, sort]);

  // Fetch on mount or when filter dependencies change (excluding text input to prevent every keystroke fetching)
  useEffect(() => {
    fetchProperties(false);
  }, [sort, city, propertyType, listingType, fetchProperties]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Update URL to make it shareable
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm) params.set('search', searchTerm);
    else params.delete('search');
    router.push(`${pathname}?${params.toString()}`);
    
    fetchProperties(false);
  };

  const handleLoadMore = () => {
    if (nextCursor) {
      fetchProperties(true, nextCursor);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Top Filter Bar */}
      <aside className="w-full">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 lg:bg-transparent lg:p-0 lg:border-none lg:shadow-none">
          {/* Mobile Filter Header */}
          <div 
            className="flex items-center justify-between gap-2 cursor-pointer lg:hidden"
            onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
          >
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-700" />
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
            </div>
            <div className="text-gray-500">
              {isMobileFiltersOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className={`space-y-6 ${isMobileFiltersOpen ? 'block pt-4 border-t border-gray-100 mt-4' : 'hidden'} lg:flex lg:flex-row lg:flex-wrap lg:items-end lg:gap-4 lg:space-y-0 lg:pt-0 lg:border-0 lg:mt-0`}>
            <div className="lg:flex-1 lg:min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Keywords</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. pool, luxury..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
                <Search className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
              </div>
            </div>

            <div className="lg:flex-1 lg:min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
              <CustomSelect
                value={city}
                onChange={setCity}
                options={[
                  { value: '', label: 'Any City' },
                  { value: 'Mumbai', label: 'Mumbai' },
                  { value: 'Delhi', label: 'Delhi' },
                  { value: 'Bangalore', label: 'Bangalore' },
                  { value: 'Pune', label: 'Pune' },
                  { value: 'Chennai', label: 'Chennai' },
                ]}
              />
            </div>

            <div className="lg:flex-1 lg:min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
              <CustomSelect
                value={propertyType}
                onChange={setPropertyType}
                options={[
                  { value: '', label: 'Any Type' },
                  { value: 'apartment', label: 'Apartment' },
                  { value: 'house', label: 'House' },
                  { value: 'villa', label: 'Villa' },
                  { value: 'commercial', label: 'Commercial' },
                  { value: 'plot', label: 'Plot' },
                ]}
              />
            </div>

            <div className="lg:flex-1 lg:min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Listing Type</label>
              <CustomSelect
                value={listingType}
                onChange={setListingType}
                options={[
                  { value: '', label: 'Buy & Rent' },
                  { value: 'sale', label: 'For Sale' },
                  { value: 'rent', label: 'For Rent' },
                ]}
              />
            </div>

            <div className="lg:flex-1 lg:min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Min Price (₹)</label>
              <input
                type="number"
                placeholder="e.g. 5000000"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full border border-gray-300 rounded-md py-2 px-3 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full lg:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors h-[42px]"
            >
              Apply Filters
            </button>
          </form>
        </div>
      </aside>

      {/* Property Grid */}
      <div className="flex-1">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {properties.length > 0 ? 'Available Properties' : 'No properties found'}
          </h1>
          
          <div className="flex items-center gap-3 w-full sm:w-auto mt-2 sm:mt-0 justify-between sm:justify-end">
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Sort by:</span>
            <CustomSelect
              value={sort}
              onChange={setSort}
              className="w-[180px] sm:w-48"
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'price_asc', label: 'Price: Low to High' },
                { value: 'price_desc', label: 'Price: High to Low' },
              ]}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-md mb-6 border border-red-200">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {nextCursor && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2 px-6 rounded-md shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isLoadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {isLoadingMore ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
            
            {!nextCursor && properties.length > 0 && (
              <div className="mt-12 text-center text-gray-500 text-sm">
                You've reached the end of the list.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-24"><Loader2 className="h-8 w-8 text-blue-600 animate-spin" /></div>}>
      <PropertiesContent />
    </Suspense>
  );
}
