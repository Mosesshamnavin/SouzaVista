'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/lib/api-client';
import PropertyCard from '@/components/PropertyCard';
import { Loader2, Plus, Edit, Trash2, Mail, MessageSquare, Home } from 'lucide-react';
import Link from 'next/link';

type Tab = 'properties' | 'leads' | 'sent';

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>('properties');
  const [properties, setProperties] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<{ sent: any[], received: any[] }>({ sent: [], received: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch User's Properties
        const propsRes = await apiClient.get<any>(`/properties?owner_id=${user.id}`);
        setProperties(propsRes.data.data.data);

        // Fetch User's Inquiries (Sent and Received)
        const inqRes = await apiClient.get<any>('/inquiries');
        setInquiries(inqRes.data.data);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;
    try {
      await apiClient.delete(`/properties/${id}`);
      setProperties(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete property.');
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user.name}!</p>
        </div>
        <Link 
          href="/properties/new" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          List a Property
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('properties')}
            className={`${
              activeTab === 'properties'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            My Properties ({properties.length})
          </button>
          <button
            onClick={() => setActiveTab('leads')}
            className={`${
              activeTab === 'leads'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            Leads Received ({inquiries.received.length})
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`${
              activeTab === 'sent'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            Inquiries Sent ({inquiries.sent.length})
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="animate-in fade-in duration-300">
        
        {/* Properties Tab */}
        {activeTab === 'properties' && (
          <div>
            {properties.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-100 shadow-sm">
                <Home className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No properties listed</h3>
                <p className="mt-1 text-gray-500">Get started by creating a new listing.</p>
                <div className="mt-6">
                  <Link href="/properties/new" className="text-blue-600 hover:text-blue-700 font-medium bg-blue-50 px-4 py-2 rounded-md">
                    Create Listing
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map(property => (
                  <div key={property.id} className="relative group flex flex-col">
                    <div className="flex-1">
                      <PropertyCard property={property} />
                    </div>
                    {/* Management Overlay / Actions */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link 
                        href={`/properties/${property.id}/edit`}
                        className="bg-white p-2 rounded-full shadow-md text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Edit Property"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button 
                        onClick={() => handleDelete(property.id)}
                        className="bg-white p-2 rounded-full shadow-md text-gray-700 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete Property"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="bg-gray-50 p-3 mt-2 rounded-b-xl border border-gray-100 flex justify-between items-center text-sm shadow-sm">
                      <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                        property.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {property.status}
                      </span>
                      <span className="text-gray-500">
                        {new Date(property.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Leads Tab */}
        {activeTab === 'leads' && (
          <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden">
            {inquiries.received.length === 0 ? (
              <div className="text-center py-12">
                <Mail className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No leads yet</h3>
                <p className="mt-1 text-gray-500">When users inquire about your properties, they will appear here.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {inquiries.received.map(inquiry => (
                  <li key={inquiry.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex flex-col md:flex-row gap-4 justify-between">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">Lead</span>
                          <span className="text-sm text-gray-500">{new Date(inquiry.created_at).toLocaleString()}</span>
                        </div>
                        <h4 className="text-lg font-medium text-gray-900">
                          Inquiry for <Link href={`/properties/${inquiry.property_id}`} className="text-blue-600 hover:underline">{inquiry.property_title}</Link>
                        </h4>
                        <div className="bg-gray-50 p-4 rounded-md border border-gray-100 text-gray-700 whitespace-pre-wrap">
                          "{inquiry.message}"
                        </div>
                      </div>
                      <div className="md:w-64 bg-white p-4 rounded-md border border-gray-200 shadow-sm flex flex-col justify-center">
                        <p className="text-sm font-medium text-gray-900 mb-1">Contact Details</p>
                        <p className="text-sm text-gray-600">{inquiry.user_name}</p>
                        <p className="text-sm text-gray-600">{inquiry.user_email}</p>
                        <p className="text-sm text-gray-900 font-medium mt-2">{inquiry.contact_phone}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Sent Tab */}
        {activeTab === 'sent' && (
          <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden">
            {inquiries.sent.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No inquiries sent</h3>
                <p className="mt-1 text-gray-500">You haven't contacted any property owners yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {inquiries.sent.map(inquiry => (
                  <li key={inquiry.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <span className="bg-gray-100 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded">Sent</span>
                        <span className="text-sm text-gray-500">{new Date(inquiry.created_at).toLocaleString()}</span>
                      </div>
                      <h4 className="text-lg font-medium text-gray-900">
                        Property: <Link href={`/properties/${inquiry.property_id}`} className="text-blue-600 hover:underline">{inquiry.property_title}</Link>
                      </h4>
                      <div className="bg-gray-50 p-4 rounded-md border border-gray-100 text-gray-700 whitespace-pre-wrap mt-2">
                        {inquiry.message}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
