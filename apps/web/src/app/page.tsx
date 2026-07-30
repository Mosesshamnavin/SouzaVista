import Link from 'next/link';
import { Search, Home as HomeIcon, MapPin, Key } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="relative -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-blue-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80" 
            alt="Luxury home" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
            Find your next perfect place with ease.
          </h1>
          <p className="text-xl sm:text-2xl text-blue-100 mb-10 max-w-2xl">
            SouzaVista is the premier real estate platform for finding apartments, houses, and villas that match your lifestyle.
          </p>
          
          <div className="bg-white p-2 rounded-lg shadow-xl flex flex-col sm:flex-row gap-2 max-w-2xl">
            <div className="flex-1 flex items-center bg-gray-50 rounded-md px-4 py-3 border border-gray-200">
              <Search className="h-5 w-5 text-gray-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search by city, locality, or keyword..." 
                className="bg-transparent border-none outline-none w-full text-gray-900 placeholder-gray-500"
              />
            </div>
            <Link 
              href="/properties" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-md font-medium text-center transition-colors flex items-center justify-center whitespace-nowrap"
            >
              Search Properties
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">Why choose SouzaVista?</h2>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">We provide the most accurate, up-to-date real estate listings and a seamless user experience.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <HomeIcon className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Extensive Listings</h3>
            <p className="text-gray-600">Access thousands of verified properties updated daily across top cities in India.</p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <MapPin className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Advanced Search</h3>
            <p className="text-gray-600">Find exactly what you're looking for with our powerful filtering and mapping tools.</p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <Key className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Direct Contact</h3>
            <p className="text-gray-600">Connect directly with property owners and agents without unnecessary middlemen.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
