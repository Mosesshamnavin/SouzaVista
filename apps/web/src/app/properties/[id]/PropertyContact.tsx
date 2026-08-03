'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import InquiryModal from '@/components/InquiryModal';

interface PropertyContactProps {
  propertyId: string;
  propertyTitle: string;
  ownerId: string;
}

export default function PropertyContact({ propertyId, propertyTitle, ownerId }: PropertyContactProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isOwner = user?.id === ownerId;

  const handleContactClick = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setIsModalOpen(true);
  };

  return (
    <>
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

      <InquiryModal 
        propertyId={propertyId} 
        propertyTitle={propertyTitle}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
