import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, CheckCircle, Calendar, MapPin, Phone, User, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api';

export default function Checkout() {
  const { cart, cartTotal, cartTotalWeight, updateCartQuantity, removeFromCart, clearCart, user } = useApp();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [sharingLoc, setSharingLoc] = useState(false);
  const [sharedLocSuccess, setSharedLocSuccess] = useState(false);
  const [locError, setLocError] = useState(null);

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      setLocError("Geolocation is not supported by your browser.");
      return;
    }
    
    setSharingLoc(true);
    setLocError(null);
    setSharedLocSuccess(false);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          await api.shareOrderLocation(orderSuccess.id, latitude, longitude);
          setSharedLocSuccess(true);
        } catch (err) {
          setLocError(
            err.response?.data?.message ||
            err.message ||
            'Failed to save location. Please try again.'
          );
        } finally {
          setSharingLoc(false);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        let errorMsg = "Failed to retrieve location. Please grant permission.";
        if (err.code === 1) {
          errorMsg = "Permission denied. Please enable location services in your browser settings.";
        } else if (err.code === 2) {
          errorMsg = "Position unavailable. Please try again or check your GPS signal.";
        } else if (err.code === 3) {
          errorMsg = "Request timed out. Please try again.";
        }
        setLocError(errorMsg);
        setSharingLoc(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // Form states
  const [customerName, setCustomerName] = useState(user ? user.name : '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setLoading(true);
    setError(null);

    // Format payload
    const payload = {
      customerName,
      customerPhone,
      deliveryAddress,
      deliveryTime: new Date(deliveryTime).toISOString(),
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    try {
      const order = await api.createOrder(payload);
      setOrderSuccess(order);
      clearCart();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to place order. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Success view
  if (orderSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center">
          <CheckCircle className="h-16 w-16 text-green-600 mb-4 animate-bounce" />
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Order Placed Successfully!</h2>
          <p className="text-gray-600 mb-6 max-w-md">
            Thank you for shopping with us, <span className="font-semibold">{orderSuccess.customerName}</span>. 
            We have received your order and are starting to prepare it.
          </p>

          <div className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 text-left text-sm space-y-2">
            <div>
              <span className="text-gray-400 font-medium">Order ID:</span>{' '}
              <span className="font-mono text-gray-900 font-semibold">{orderSuccess.id}</span>
            </div>
            <div>
              <span className="text-gray-400 font-medium">Delivery Address:</span>{' '}
              <span className="text-gray-900 font-semibold">{orderSuccess.deliveryAddress}</span>
            </div>
            <div>
              <span className="text-gray-400 font-medium">Total Price:</span>{' '}
              <span className="text-gray-900 font-bold">₹{Number(orderSuccess.totalPrice).toFixed(2)}</span>
            </div>
            <div>
              <span className="text-gray-400 font-medium">Total Weight:</span>{' '}
              <span className="text-gray-900 font-bold">{Number(orderSuccess.totalWeight).toFixed(1)} kg/litres</span>
            </div>
          </div>

          <div className="w-full mb-6 p-4 border rounded-xl bg-green-50/50 border-green-200/50 text-left">
            <h3 className="font-bold text-gray-900 text-sm mb-1 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-green-700" /> Share Delivery Coordinates
            </h3>
            <p className="text-xs text-gray-500 mb-3">
              Help our delivery agent locate your address precisely. Share your exact GPS location.
            </p>
            {sharedLocSuccess ? (
              <div className="flex items-center gap-2 text-green-700 font-semibold text-sm bg-green-100/80 border border-green-200 rounded-lg p-2.5 animate-fadeIn">
                <CheckCircle className="h-4.5 w-4.5 shrink-0" />
                <span>GPS coordinates shared successfully!</span>
              </div>
            ) : (
              <div>
                {locError && (
                  <div className="text-red-700 text-xs bg-red-50 border border-red-200 rounded-lg p-2.5 mb-2.5">
                    {locError}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleShareLocation}
                  disabled={sharingLoc}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-green-700 hover:bg-green-800 disabled:bg-green-600/50 text-white rounded-lg text-sm font-semibold transition-all cursor-pointer shadow-xs"
                >
                  {sharingLoc ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      <span>Retrieving Coordinates...</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="h-4 w-4" />
                      <span>Share Current GPS Location</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-3 bg-green-700 hover:bg-green-800 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Auth check
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center flex flex-col items-center">
        <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Account Required</h2>
        <p className="text-gray-500 text-sm mb-6">
          You must log in or register a customer account to save your cart and book products.
        </p>
        <Link
          to="/login"
          state={{ from: { pathname: '/checkout' } }}
          className="px-6 py-2.5 bg-green-700 hover:bg-green-800 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm"
        >
          Login / Register
        </Link>
      </div>
    );
  }

  // Empty cart view
  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center flex flex-col items-center">
        <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
        <p className="text-gray-500 text-sm mb-6">Looks like you haven't added anything to your cart yet.</p>
        <Link
          to="/"
          className="px-6 py-2.5 bg-green-700 hover:bg-green-800 text-white rounded-lg text-sm font-semibold transition-colors flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Shop</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/" className="inline-flex items-center space-x-2 text-gray-500 hover:text-green-700 mb-6 text-sm">
        <ArrowLeft className="h-4 w-4" />
        <span>Continue Shopping</span>
      </Link>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-8">Checkout</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 p-6 shadow-2xs">
          <h2 className="font-bold text-lg text-gray-900 mb-4 flex items-center justify-between">
            <span>Review Items</span>
            <span className="text-xs font-normal text-gray-500">({cart.length} unique items)</span>
          </h2>

          <div className="divide-y divide-gray-100">
            {cart.map((item) => {
              const hasBulkDiscount = item.product.bulkDiscount && item.quantity >= 2;
              const originalUnitPrice = Number(item.product.price);
              const unitPrice = hasBulkDiscount ? originalUnitPrice * 0.95 : originalUnitPrice;
              const itemTotalWeight = Number(item.product.unitSize) * item.quantity;
              
              return (
                <div key={item.product.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="h-16 w-16 bg-gray-100 rounded-md overflow-hidden shrink-0">
                      {item.product.imageUrl ? (
                        <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400 bg-green-50">
                          Staple
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">{item.product.name}</h3>
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs mt-1 text-gray-500">
                        <span>Pack: {item.product.unitSize} {item.product.unit}</span>
                        <span>•</span>
                        {hasBulkDiscount ? (
                          <span>
                            Price: <span className="line-through text-red-500 mr-1">₹{originalUnitPrice.toFixed(2)}</span>
                            <span className="text-green-700 font-semibold">₹{unitPrice.toFixed(2)}</span> each
                          </span>
                        ) : (
                          <span>Price: ₹{originalUnitPrice.toFixed(2)} each</span>
                        )}
                        <span>•</span>
                        <span className="text-blue-900 font-medium">Total weight: {itemTotalWeight.toFixed(1)} {item.product.unit}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* Quantity control */}
                    <div className="flex items-center border border-gray-200 rounded-md bg-gray-50">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 hover:text-green-600 transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2 text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stockQuantity}
                        className="p-1 hover:text-green-600 disabled:opacity-50 transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-gray-100 mt-6 pt-4 flex flex-col space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>Total Weight of Goods:</span>
              <span className="font-bold text-blue-900 text-sm">{cartTotalWeight.toFixed(1)} kg/litres</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-50">
              <span className="text-gray-700 font-bold text-sm">Estimated Total</span>
              <span className="text-2xl font-extrabold text-gray-900">₹{cartTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Right: Checkout Details Form */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-gray-200 p-6 shadow-2xs">
          <h2 className="font-bold text-lg text-gray-900 mb-4">Delivery Details</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4.5 w-4.5" />
                <input
                  type="text"
                  required
                  placeholder="Amit Sharma"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4.5 w-4.5" />
                <input
                  type="tel"
                  required
                  placeholder="+91 97011 86366"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                Delivery Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-gray-400 h-4.5 w-4.5" />
                <textarea
                  required
                  rows="3"
                  placeholder="Flat 402, Sai Residency, HSR Layout, Bengaluru, Karnataka - 560102"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            {/* Delivery Time */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                Preferred Delivery Date & Time
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4.5 w-4.5" />
                <input
                  type="datetime-local"
                  required
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3 bg-green-700 hover:bg-green-800 disabled:bg-green-600/50 text-white rounded-lg text-sm font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm"
            >
              {loading ? (
                <>
                  <Loader className="h-4.5 w-4.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Place Order (₹{cartTotal.toFixed(2)})</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
