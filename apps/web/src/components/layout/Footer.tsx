export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <span className="font-bold text-xl tracking-tight text-gray-900 mb-4 block">SouzaVista</span>
            <p className="text-gray-500 text-sm max-w-xs">
              India's fastest-growing premium real estate platform. Find your dream home, luxury villa, or commercial space with zero hassle.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><a href="/properties" className="hover:text-blue-600 transition-colors">Browse Properties</a></li>
              <li><a href="/properties/new" className="hover:text-blue-600 transition-colors">List a Property</a></li>
              <li><a href="/register" className="hover:text-blue-600 transition-colors">Sign Up</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Contact Us</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>Email: shamnavin13@gmail.com</li>
              <li>Phone: +91 9943831469</li>
              <li>Address: Tech Park, Chennai, India</li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-100 md:flex md:items-center md:justify-between">
          <p className="text-base text-gray-400">
            &copy; {new Date().getFullYear()} SouzaVista Real Estate. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
