'use client';

import Link from 'next/link';
import { Search, MapPin, Building2, TrendingUp, IndianRupee } from 'lucide-react';
import { HeroHighlight, Highlight } from '@/components/ui/hero-highlight';
import { BentoGrid, BentoGridItem } from '@/components/ui/bento-grid';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/properties?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push('/properties');
    }
  };

  const trendingItems = [
    {
      title: "Luxury Villas in Goa",
      description: "Explore beachfront properties and private pools.",
      header: <img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2000&auto=format&fit=crop" alt="Villa" className="flex-1 w-full h-full min-h-[10rem] object-cover rounded-xl" />,
      icon: <Building2 className="h-4 w-4 text-neutral-500" />,
      link: "/properties?property_type=villa",
    },
    {
      title: "High-Rise Apartments in Mumbai",
      description: "Live above the clouds with stunning city views.",
      header: <img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=2000&auto=format&fit=crop" alt="Apartment" className="flex-1 w-full h-full min-h-[10rem] object-cover rounded-xl" />,
      icon: <TrendingUp className="h-4 w-4 text-neutral-500" />,
      link: "/properties?city=Mumbai",
    },
    {
      title: "Affordable Housing in Pune",
      description: "Great neighborhoods perfect for families and IT professionals.",
      header: <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2000&auto=format&fit=crop" alt="House" className="flex-1 w-full h-full min-h-[10rem] object-cover rounded-xl" />,
      icon: <IndianRupee className="h-4 w-4 text-neutral-500" />,
      link: "/properties?city=Pune",
    },
    {
      title: "Commercial Spaces in Bangalore",
      description: "Set up your startup in the Silicon Valley of India.",
      header: <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format&fit=crop" alt="Commercial" className="flex-1 w-full h-full min-h-[10rem] object-cover rounded-xl" />,
      icon: <MapPin className="h-4 w-4 text-neutral-500" />,
      link: "/properties?property_type=commercial",
    },
  ];

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Animated Hero Section */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8">
        <HeroHighlight containerClassName="h-[35rem] sm:h-[40rem] rounded-b-3xl">
          <div className="flex flex-col items-center justify-center max-w-4xl px-4 text-center">
            <div className="mb-6 inline-flex items-center rounded-full border-2 border-blue-400/50 bg-blue-400/20 px-6 py-2 text-lg font-bold text-blue-100 backdrop-blur-md shadow-[0_0_15px_rgba(37,99,235,0.5)]">
              SouzaVista
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white tracking-tight mb-8">
              Discover your perfect <br></br><Highlight>dream home.</Highlight>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-10 max-w-2xl mx-auto font-medium">
              Join thousands of buyers and renters on SouzaVista, the fastest-growing real estate platform in India.
            </p>
            
            {/* Premium Pill Search Bar */}
            <form onSubmit={handleSearch} className="w-full max-w-3xl bg-white p-2 rounded-full shadow-2xl flex flex-col sm:flex-row items-center gap-2 border border-gray-100">
              <div className="flex-1 flex items-center px-4 w-full">
                <Search className="h-5 w-5 text-gray-400 mr-3 flex-shrink-0" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by city, locality, or landmark..." 
                  className="bg-transparent border-none outline-none w-full text-gray-900 placeholder-gray-400 font-medium text-lg py-3 focus:ring-0"
                  />
                </div>
              <button type="submit" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition-all hover:shadow-lg active:scale-95 whitespace-nowrap">
                Search
              </button>
            </form>
            
            <div className="mt-8 flex gap-4 text-sm font-medium text-gray-500">
              <span>Popular:</span>
              <Link href="/properties?city=Mumbai" className="hover:text-blue-600 transition-colors">Mumbai</Link>
              <Link href="/properties?city=Bangalore" className="hover:text-blue-600 transition-colors">Bangalore</Link>
              <Link href="/properties?city=Delhi" className="hover:text-blue-600 transition-colors">Delhi</Link>
            </div>
          </div>
        </HeroHighlight>
      </section>

      {/* Bento Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-gray-900">Trending Collections</h2>
          <p className="text-gray-500 mt-2">Explore the most sought-after properties right now.</p>
        </div>
        
        <BentoGrid className="max-w-5xl mx-auto">
          {trendingItems.map((item, i) => (
            <div key={i} className={i === 0 || i === 3 ? "md:col-span-2" : ""}>
              <Link href={item.link} className="block h-full">
                <BentoGridItem
                  title={item.title}
                  description={item.description}
                  header={item.header}
                  icon={item.icon}
                  className="h-full border-gray-100 hover:border-blue-100 transition-colors cursor-pointer bg-white"
                />
              </Link>
            </div>
          ))}
        </BentoGrid>
      </section>

      {/* Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-12">
        <div className="bg-gradient-to-br from-blue-700 to-blue-600 rounded-3xl p-12 text-center text-white shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 relative z-10">Are you a property owner?</h2>
          <p className="text-blue-100 mb-8 max-w-2xl mx-auto text-lg relative z-10">
            List your property on SouzaVista today and connect with thousands of verified buyers and tenants directly. Zero hidden fees.
          </p>
          <Link href="/register" className="inline-block bg-white text-blue-900 font-bold py-4 px-10 rounded-xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl active:scale-95 relative z-10">
            Post Property for Free
          </Link>
        </div>
      </section>
    </div>
  );
}
