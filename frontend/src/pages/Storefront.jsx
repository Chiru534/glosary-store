import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingBag, AlertCircle, Loader } from 'lucide-react';
import { api } from '../api';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['All', 'Rice & Grains', 'Flours', 'Oils & Ghee', 'Pulses', 'Spices', 'Packaged Snacks', 'Detergents', 'Soaps & Cleaners', 'Salt & Sugar', 'Beverages'];

export default function Storefront() {
  const { addToCart, cart, cartCount, cartTotal } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'All';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const setSelectedCategory = (category) => {
    const newParams = new URLSearchParams(searchParams);
    if (category === 'All') {
      newParams.delete('category');
    } else {
      newParams.set('category', category);
    }
    setSearchParams(newParams);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const catFilter = selectedCategory === 'All' ? null : selectedCategory;
      const data = await api.getProducts(catFilter);
      setProducts(data);
    } catch (err) {
      setError(err.message || 'Failed to load products. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getProductCartQuantity = (productId) => {
    const item = cart.find((c) => c.product.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden mb-8 bg-gradient-to-r from-blue-900 to-indigo-950 text-white p-8 sm:p-12 shadow-md">
        <div className="max-w-xl space-y-2">
          <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Staples & Essentials
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Heavy Staples, Delivered Directly
          </h1>
          <p className="text-blue-100 text-sm sm:text-base">
            No heavy lifting, no backaches. We deliver 5kg, 10kg, and 20kg packs of high-quality grains, flours, oils, and cleaning liquids right into your home entryway.
          </p>
        </div>
      </div>

      {/* Controls: Search and Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search daily essentials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-colors shadow-2xs"
          />
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 md:pb-0">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-2xs ${
                selectedCategory === category
                  ? 'bg-blue-900 text-white'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader className="h-10 w-10 text-blue-900 animate-spin mb-4" />
          <p className="text-gray-500 text-sm font-medium">Gathering our inventory items...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start space-x-3 text-red-800">
          <AlertCircle className="h-6 w-6 shrink-0 text-red-600" />
          <div>
            <h3 className="font-semibold text-base">Error Loading Storefront</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button
              onClick={fetchProducts}
              className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
          <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700">No staples found</h3>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 pb-16 md:pb-0">
          {filteredProducts.map((product) => {
            const inCartQty = getProductCartQuantity(product.id);
            const isOutOfStock = product.stockQuantity <= 0;
            const isLowStock = !isOutOfStock && product.stockQuantity <= 5;
            
            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs hover:shadow-md transition-shadow flex flex-col group justify-between"
              >
                {/* Image */}
                <div className="aspect-video w-full bg-gray-100 relative overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold bg-blue-50 text-center text-xs p-2">
                      Lohithnihal Kirana Sarakulu Staples
                    </div>
                  )}
                  {isOutOfStock ? (
                    <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                      Out of Stock
                    </span>
                  ) : isLowStock ? (
                    <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                      Only {product.stockQuantity} left
                    </span>
                  ) : null}

                  {product.bulkDiscount && (
                    <span className="absolute bottom-2 left-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                      5% Bulk Discount (Buy 2+)
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-blue-900 bg-blue-50 px-2 py-0.5 rounded-sm">
                        {product.category}
                      </span>
                      <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-sm">
                        Size: {product.unitSize} {product.unit}
                      </span>
                    </div>
                    <h3 className="font-bold text-blue-950 mt-2 text-sm sm:text-base line-clamp-2 min-h-[2.5rem] leading-tight">
                      {product.name}
                    </h3>
                    <p className="text-gray-500 text-xs line-clamp-2 min-h-[2rem]">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">Staple Price</span>
                      <div className="flex items-baseline space-x-1">
                        {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                          <span className="text-xs line-through text-red-500 font-medium">
                            ₹{Number(product.originalPrice).toFixed(0)}
                          </span>
                        )}
                        <span className="text-base font-black text-green-700">
                          ₹{Number(product.price).toFixed(0)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => addToCart(product, 1)}
                      disabled={isOutOfStock || inCartQty >= product.stockQuantity}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                        isOutOfStock
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : inCartQty >= product.stockQuantity
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-900 hover:bg-blue-950 text-white shadow-2xs hover:shadow-xs'
                      }`}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        {inCartQty > 0 
                          ? `In Cart (${inCartQty})` 
                          : isOutOfStock 
                          ? 'Sold Out' 
                          : 'Add to Cart'
                        }
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Mobile Cart Bar */}
      {cart.length > 0 && (
        <div className="md:hidden fixed bottom-[52px] left-0 right-0 bg-blue-900 text-white px-4 py-3 flex justify-between items-center shadow-lg z-40">
          <div className="flex items-center space-x-2">
            <span className="bg-orange-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded">
              {cartCount} Packs
            </span>
            <span className="text-xs font-bold">₹{cartTotal.toFixed(2)}</span>
          </div>
          <Link to="/checkout" className="text-xs font-extrabold flex items-center space-x-1 hover:underline text-orange-400">
            <span>Checkout</span>
            <span className="text-sm font-bold">→</span>
          </Link>
        </div>
      )}
    </div>
  );
}
