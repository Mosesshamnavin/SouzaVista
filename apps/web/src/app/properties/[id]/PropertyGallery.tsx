'use client';

import { useState } from 'react';

interface PropertyImage {
  url: string;
  is_primary: boolean;
}

interface PropertyGalleryProps {
  propertyId: string;
  title: string;
  listingType: string;
  propertyType: string;
  images: PropertyImage[];
}

export default function PropertyGallery({ propertyId, title, listingType, propertyType, images }: PropertyGalleryProps) {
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
  const imageIndex = propertyId 
    ? parseInt(propertyId.replace(/\D/g, '').slice(-4) || '0', 10) % DUMMY_IMAGES.length 
    : 0;

  const fallbackImage = DUMMY_IMAGES[imageIndex];

  const primaryImage = images?.find((img) => img.is_primary) || images?.[0];
  const initialImage = primaryImage 
    ? (primaryImage.url.startsWith('http') ? primaryImage.url : `http://localhost:5000${primaryImage.url}`)
    : fallbackImage;

  const [activeImage, setActiveImage] = useState<string>(initialImage);

  return (
    <>
      <div className="bg-gray-100 rounded-2xl overflow-hidden aspect-video relative border border-gray-200 shadow-sm">
        <img 
          src={activeImage} 
          alt={title} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
            For {listingType}
          </span>
          <span className="bg-gray-900/80 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm capitalize">
            {propertyType}
          </span>
        </div>
      </div>

      {images && images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {images.map((img, idx) => {
            const url = img.url.startsWith('http') ? img.url : `http://localhost:5000${img.url}`;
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
    </>
  );
}
