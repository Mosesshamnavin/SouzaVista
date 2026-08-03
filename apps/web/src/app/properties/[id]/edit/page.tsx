'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Upload, X, Loader2, Home, MapPin, IndianRupee, ArrowLeft } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/context/AuthContext';
import CustomSelect from '@/components/CustomSelect';

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const resolvedParams = use(params);
  const propertyId = resolvedParams.id;

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    city: '',
    locality: '',
    property_type: 'apartment',
    listing_type: 'sale',
    bedrooms: '1',
    bathrooms: '1',
    area_sqft: '',
    price: '',
  });

  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<any[]>([]);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchProperty = async () => {
      try {
        const response = await apiClient.get(`/properties/${propertyId}`);
        const prop = response.data.data;
        
        // Only owner can edit
        if (prop.owner_id !== user.id) {
          router.push(`/properties/${propertyId}`);
          return;
        }

        setFormData({
          title: prop.title || '',
          description: prop.description || '',
          city: prop.city || '',
          locality: prop.locality || '',
          property_type: prop.property_type || 'apartment',
          listing_type: prop.listing_type || 'sale',
          bedrooms: prop.bedrooms?.toString() || '1',
          bathrooms: prop.bathrooms?.toString() || '1',
          area_sqft: prop.area_sqft?.toString() || '',
          price: prop.price?.toString() || '',
        });

        if (prop.images && prop.images.length > 0) {
          setExistingImages(prop.images);
        }
      } catch (err: any) {
        setError('Failed to fetch property details.');
      } finally {
        setIsFetching(false);
      }
    };

    fetchProperty();
  }, [propertyId, user, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      
      // Limit to 10 images total
      if (images.length + newFiles.length + existingImages.length > 10) {
        setError('You can only have a maximum of 10 images.');
        return;
      }

      setImages(prev => [...prev, ...newFiles]);
      
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeNewImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const submitData = new FormData();
      
      Object.entries(formData).forEach(([key, value]) => {
        submitData.append(key, value);
      });

      images.forEach(image => {
        submitData.append('images', image);
      });

      await apiClient.put(`/properties/${propertyId}`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      router.push(`/properties/${propertyId}`);
    } catch (err: any) {
      if (err.response?.data?.details) {
        const detailsStr = err.response.data.details
          .map((d: any) => d.message)
          .join(', ');
        setError(`Validation failed: ${detailsStr}`);
      } else {
        setError(err.response?.data?.error || err.message || 'Failed to update property');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvalid = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('Please fill in all required fields. Scroll up to check for missing information.');
  };

  if (isFetching) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Property</h1>
          <p className="text-gray-500 mt-2">Update your property details below.</p>
        </div>
        <Link href={`/properties/${propertyId}`} className="text-gray-500 hover:text-gray-700 flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Property
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 border border-red-200 flex items-start gap-3">
          <X className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} onInvalid={handleInvalid} className="space-y-8 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
        
        {/* Basic Details */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Home className="w-5 h-5 text-blue-600" />
            Basic Details
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Property Title</label>
              <input
                type="text"
                name="title"
                required
                placeholder="e.g. Luxurious 3BHK Apartment in Bandra"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Listing Type</label>
              <CustomSelect
                value={formData.listing_type}
                onChange={(val) => setFormData({ ...formData, listing_type: val })}
                options={[
                  { value: 'sale', label: 'For Sale' },
                  { value: 'rent', label: 'For Rent' },
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
              <CustomSelect
                value={formData.property_type}
                onChange={(val) => setFormData({ ...formData, property_type: val })}
                options={[
                  { value: 'apartment', label: 'Apartment' },
                  { value: 'house', label: 'House' },
                  { value: 'villa', label: 'Villa' },
                  { value: 'plot', label: 'Plot' },
                  { value: 'commercial', label: 'Commercial' },
                  { value: 'pg', label: 'PG / Co-living' },
                ]}
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                required
                rows={4}
                placeholder="Describe your property's best features..."
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              ></textarea>
            </div>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Location & Price */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Location & Price
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
              <input
                type="text"
                name="city"
                required
                placeholder="e.g. Mumbai"
                value={formData.city}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Locality / Area</label>
              <input
                type="text"
                name="locality"
                required
                placeholder="e.g. Bandra West"
                value={formData.locality}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <IndianRupee className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  name="price"
                  required
                  min="0"
                  placeholder="e.g. 5000000"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Area (Sq.Ft)</label>
              <input
                type="number"
                name="area_sqft"
                required
                min="1"
                placeholder="e.g. 1200"
                value={formData.area_sqft}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
              <input
                type="number"
                name="bedrooms"
                required
                min="0"
                value={formData.bedrooms}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bathrooms</label>
              <input
                type="number"
                name="bathrooms"
                required
                min="0"
                value={formData.bathrooms}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Images */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-600" />
            Property Images
          </h2>
          
          <div className="mt-2">
            <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:border-blue-500 transition-colors bg-gray-50">
              <div className="space-y-1 text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600 justify-center">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none px-2 py-1">
                    <span>Upload new files</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="image/*" onChange={handleImageChange} />
                  </label>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB (Max 10 total)</p>
              </div>
            </div>
          </div>

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700">Existing Images</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {existingImages.map((img, index) => {
                  const url = img.url.startsWith('http') ? img.url : `http://localhost:5000${img.url}`;
                  return (
                    <div key={index} className="relative group rounded-xl overflow-hidden aspect-square border border-gray-200 opacity-80">
                      <img src={url} alt="Existing" className="w-full h-full object-cover" />
                      {img.is_primary && (
                        <div className="absolute bottom-0 left-0 right-0 bg-blue-600/90 text-white text-xs font-bold text-center py-1">
                          Cover Image
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* New Image Previews */}
          {imagePreviews.length > 0 && (
            <div className="space-y-2 mt-6">
              <h3 className="text-sm font-medium text-gray-700">New Images to Upload</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {imagePreviews.map((src, index) => (
                  <div key={index} className="relative group rounded-xl overflow-hidden aspect-square border border-gray-200">
                    <img src={src} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Saving...
              </span>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
