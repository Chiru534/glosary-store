import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Storefront from './pages/Storefront';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import { MapPin, Phone, Mail, Instagram } from 'lucide-react';

export default function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col scroll-smooth">
          <Navbar />
          <main className="flex-1 pb-16 md:pb-0">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/shop" element={<Storefront />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </main>
          
          {/* Premium Family Grocery Footer */}
          <footer id="contact" className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
              {/* Col 1 */}
              <div className="md:col-span-4 space-y-4">
                <span className="text-xl font-black text-white tracking-tight flex items-center space-x-2">
                  <span className="h-6 w-6 rounded-md bg-orange-500 flex items-center justify-center text-white text-xs font-bold">L</span>
                  <span>Lohithnihal<span className="text-green-500"> Kirana Sarakulu</span></span>
                </span>
                <p className="text-xs leading-relaxed text-gray-500">
                  Sourced with care, packed with absolute hygiene, and delivered right to your apartment doorstep. A proud family business serving local residential households since 2012.
                </p>
                <p className="font-semibold text-gray-500">© {new Date().getFullYear()} Lohithnihal Kirana Sarakulu. All rights reserved.</p>
              </div>

              {/* Col 2 */}
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Quick Links</h4>
                <ul className="space-y-2 text-xs">
                  <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
                  <li><a href="/shop" className="hover:text-white transition-colors">Shop Products</a></li>
                  <li><a href="/#about" className="hover:text-white transition-colors">Our Legacy Story</a></li>
                  <li><a href="/#features" className="hover:text-white transition-colors">Quality Standards</a></li>
                </ul>
              </div>

              {/* Col 3 */}
              <div className="md:col-span-3 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Categories</h4>
                <ul className="space-y-2 text-xs">
                  <li><a href="/shop?category=Rice%2520%2526%2520Grains" className="hover:text-white transition-colors">Rice & Grains</a></li>
                  <li><a href="/shop?category=Flours" className="hover:text-white transition-colors">Flours</a></li>
                  <li><a href="/shop?category=Oils%2520%2526%2520Ghee" className="hover:text-white transition-colors">Oils & Ghee</a></li>
                  <li><a href="/shop?category=Detergents" className="hover:text-white transition-colors">Detergents</a></li>
                </ul>
              </div>

              {/* Col 4 */}
              <div className="md:col-span-3 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Store Contact</h4>
                <ul className="space-y-2.5 text-xs text-gray-500">
                  <li className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                    <span>Sector 2, HSR Layout, Bengaluru, Karnataka 560102</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-orange-500 shrink-0" />
                    <span>+91 97011 86366</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-orange-500 shrink-0" />
                    <span>contact@lohithnihalkirana.com</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Instagram className="h-4 w-4 text-orange-500 shrink-0" />
                    <a 
                      href="https://instagram.com/palaka4637" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="hover:text-white transition-colors"
                    >
                      @palaka4637
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AppProvider>
  );
}
