import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Store, Home, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { cartCount, user, logoutUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-250 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14 sm:h-16 items-center">
            {/* Logo / Home */}
            <Link to="/" className="flex items-center space-x-1.5 text-orange-600 hover:text-orange-700 transition-colors">
              <Store className="h-6 w-6 sm:h-7 sm:w-7 text-orange-500 shrink-0" />
              <span className="font-bold text-base sm:text-lg tracking-tight text-gray-900 truncate">
                Lohithnihal<span className="text-green-600"> Kirana Sarakulu</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-4">
              <Link 
                to="/" 
                className={`font-semibold text-sm transition-colors px-2 py-1 ${isActive('/') ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
              >
                Home
              </Link>
              <Link 
                to="/shop" 
                className={`font-semibold text-sm transition-colors px-2 py-1 ${isActive('/shop') ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
              >
                Shop
              </Link>
              <a href="/#about" className="text-gray-600 hover:text-green-600 font-semibold text-sm transition-colors px-2 py-1">
                About
              </a>
              <a href="/#contact" className="text-gray-600 hover:text-green-600 font-semibold text-sm transition-colors px-2 py-1">
                Contact
              </a>

              {/* Shopping Cart Badge */}
              <Link to="/checkout" className="relative p-2 text-gray-600 hover:text-green-600 transition-colors">
                <ShoppingCart className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Auth navigation logic */}
              {user ? (
                <div className="flex items-center space-x-3 ml-2 border-l pl-4 border-gray-200">
                  <span className="text-xs text-gray-500 font-semibold">
                    Hi, <span className="text-gray-900">{user.name.split(' ')[0]}</span>
                  </span>
                  {user.role === 'ADMIN' && (
                    <Link to="/admin" className="text-gray-700 hover:text-green-600 text-xs font-bold flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>Admin Dashboard</span>
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
                    title="Logout"
                  >
                    <LogOut className="h-4.5 w-4.5" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs hover:shadow-sm"
                  title="Login or Register"
                >
                  Login
                </Link>
              )}
            </div>

            {/* Mobile Header Right Icons (Simplified) */}
            <div className="flex md:hidden items-center space-x-2">
              {user ? (
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-600 font-medium">
                    {user.name.split(' ')[0]}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-gray-400 hover:text-red-650"
                    title="Logout"
                  >
                    <LogOut className="h-4.5 w-4.5" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="p-1.5 text-gray-400 hover:text-orange-500" title="Login">
                  <User className="h-5 w-5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (Hidden on Desktop) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-1.5 px-3 z-50 flex justify-around items-center shadow-lg">
        <Link 
          to="/" 
          className={`flex flex-col items-center space-y-0.5 ${isActive('/') ? 'text-orange-500 font-bold' : 'text-gray-500'}`}
        >
          <Home className="h-5 w-5" />
          <span className="text-[10px]">Home</span>
        </Link>

        <Link 
          to="/shop" 
          className={`flex flex-col items-center space-y-0.5 ${isActive('/shop') ? 'text-orange-500 font-bold' : 'text-gray-500'}`}
        >
          <ShoppingBag className="h-5 w-5" />
          <span className="text-[10px]">Shop</span>
        </Link>

        <Link 
          to="/checkout" 
          className={`relative flex flex-col items-center space-y-0.5 ${isActive('/checkout') ? 'text-orange-500 font-bold' : 'text-gray-500'}`}
        >
          <ShoppingCart className="h-5 w-5" />
          {cartCount > 0 && (
            <span className="absolute -top-1 right-2 bg-amber-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
              {cartCount}
            </span>
          )}
          <span className="text-[10px]">Cart</span>
        </Link>

        {user && (
          <Link 
            to="/admin" 
            className={`flex flex-col items-center space-y-0.5 ${isActive('/admin') ? 'text-orange-500 font-bold' : 'text-gray-500'}`}
          >
            <User className="h-5 w-5" />
            <span className="text-[10px]">Admin</span>
          </Link>
        )}
      </div>
    </>
  );
}
