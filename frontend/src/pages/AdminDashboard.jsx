import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ClipboardList, Plus, Edit, Trash2, X, Loader, AlertCircle, RefreshCw, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api';

const CATEGORIES = ['Rice & Grains', 'Flours', 'Oils & Ghee', 'Pulses', 'Spices', 'Packaged Snacks', 'Detergents', 'Soaps & Cleaners', 'Salt & Sugar', 'Beverages'];

export default function AdminDashboard() {
  const { user, token } = useApp();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!token || !user) {
      navigate('/login');
    }
  }, [token, user, navigate]);

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [error, setError] = useState(null);

  // Modal states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null if adding

  // Product Form states
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodOriginalPrice, setProdOriginalPrice] = useState('');
  const [prodCategory, setProdCategory] = useState(CATEGORIES[0]);
  const [prodStock, setProdStock] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodUnit, setProdUnit] = useState('kg');
  const [prodUnitSize, setProdUnitSize] = useState('1');
  const [prodBulkDiscount, setProdBulkDiscount] = useState(false);
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (token) {
      fetchOrders();
      fetchProducts();
    }
  }, [token]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    setError(null);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch orders');
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
    setError(null);
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch products');
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      // Update local state
      setOrders((prevOrders) =>
        prevOrders.map((ord) =>
          ord.id === orderId ? { ...ord, status: newStatus } : ord
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to update order status');
    }
  };

  const handleOpenProductModal = (product = null) => {
    setEditingProduct(product);
    if (product) {
      setProdName(product.name);
      setProdDesc(product.description);
      setProdPrice(Number(product.price).toString());
      setProdOriginalPrice(product.originalPrice ? Number(product.originalPrice).toString() : '');
      setProdCategory(product.category);
      setProdStock(product.stockQuantity.toString());
      setProdImageUrl(product.imageUrl || '');
      setProdUnit(product.unit || 'kg');
      setProdUnitSize((product.unitSize || 1).toString());
      setProdBulkDiscount(product.bulkDiscount || false);
    } else {
      setProdName('');
      setProdDesc('');
      setProdPrice('');
      setProdOriginalPrice('');
      setProdCategory(CATEGORIES[0]);
      setProdStock('');
      setProdImageUrl('');
      setProdUnit('kg');
      setProdUnitSize('1');
      setProdBulkDiscount(false);
    }
    setIsProductModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploadingImage(true);
    try {
      const response = await api.uploadProductImage(formData);
      setProdImageUrl(response.imageUrl);
    } catch (err) {
      alert('Image upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSubmittingProduct(true);
    setError(null);

    const payload = {
      name: prodName,
      description: prodDesc,
      price: parseFloat(prodPrice),
      originalPrice: prodOriginalPrice ? parseFloat(prodOriginalPrice) : undefined,
      category: prodCategory,
      stockQuantity: parseInt(prodStock),
      imageUrl: prodImageUrl || undefined,
      unit: prodUnit,
      unitSize: parseFloat(prodUnitSize),
      bulkDiscount: prodBulkDiscount,
    };

    try {
      if (editingProduct) {
        // Edit Product
        const updated = await api.updateProduct(editingProduct.id, payload);
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updated : p)));
      } else {
        // Create Product
        const created = await api.createProduct(payload);
        setProducts((prev) => [created, ...prev]);
      }
      setIsProductModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save product');
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to delete product');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Welcome back, <span className="font-semibold text-gray-700">{user?.name}</span>
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-gray-100 p-1 rounded-lg self-start sm:self-auto shadow-2xs">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-white text-green-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Orders ({orders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'products'
                ? 'bg-white text-green-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Products ({products.length})</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6 text-sm flex items-start space-x-2">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-extrabold text-xl text-gray-900">Active Orders</h2>
            <button
              onClick={fetchOrders}
              disabled={loadingOrders}
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-500 hover:text-gray-700"
              title="Refresh Orders"
            >
              <RefreshCw className={`h-4.5 w-4.5 ${loadingOrders ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {loadingOrders ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader className="h-10 w-10 text-green-600 animate-spin mb-4" />
              <p className="text-gray-500 text-sm font-medium">Fetching orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 bg-white border rounded-xl">
              <ClipboardList className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-semibold">No orders placed yet.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs flex flex-col md:grid md:grid-cols-12"
                >
                  {/* Order Left: Customer & Info */}
                  <div className="p-6 md:col-span-5 bg-gray-50/50 border-b md:border-b-0 md:border-r border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-gray-400">ORDER ID: {order.id.slice(0, 8)}...</span>
                      <span className="text-[10px] text-gray-500 font-medium">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-bold text-gray-900 text-base">{order.customerName}</h3>
                      <p className="text-xs text-gray-600 flex items-center space-x-1.5">
                        <span className="font-semibold text-gray-400">Phone:</span>
                        <span>{order.customerPhone}</span>
                      </p>
                      <p className="text-xs text-gray-600">
                        <span className="font-semibold text-gray-400 block mb-0.5">Address:</span>
                        <span className="font-medium text-gray-800">{order.deliveryAddress}</span>
                      </p>
                      <p className="text-xs text-gray-600">
                        <span className="font-semibold text-gray-400 block mb-0.5">Preferred Time:</span>
                        <span className="bg-green-50 text-green-800 border border-green-100 rounded px-2 py-0.5 font-bold text-[10px] inline-block font-mono">
                          {new Date(order.deliveryTime).toLocaleString()}
                        </span>
                      </p>
                      {order.latitude && order.longitude && (
                        <div className="pt-2">
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${order.latitude},${order.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 hover:text-blue-800 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Open in Google Maps</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Order Mid: Items list */}
                  <div className="p-6 md:col-span-4 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Items</h4>
                      <div className="space-y-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between text-xs items-center">
                            <span className="text-gray-800 font-medium truncate max-w-[200px]">
                              {item.product.name} <span className="text-gray-400 font-normal">x{item.quantity}</span>
                            </span>
                            <span className="font-bold text-gray-700">₹{(Number(item.priceAtOrder) * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-3 mt-4 flex flex-col space-y-1">
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>Total Weight</span>
                        <span className="font-bold text-blue-900">{order.totalWeight ? Number(order.totalWeight).toFixed(1) : 0} kg/L</span>
                      </div>
                      <div className="flex justify-between items-center pt-1 border-t border-gray-50">
                        <span className="text-xs text-gray-500 font-bold">Total Price</span>
                        <span className="text-base font-extrabold text-gray-900">₹{Number(order.totalPrice).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Right: Actions / Status */}
                  <div className="p-6 md:col-span-3 bg-gray-50/20 flex flex-col justify-center items-stretch space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                        Status
                      </label>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`w-full py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-bold focus:outline-hidden ${
                          order.status === 'DELIVERED'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : order.status === 'OUT_FOR_DELIVERY'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : order.status === 'PREPARING'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-gray-50 text-gray-700'
                        }`}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PREPARING">Preparing</option>
                        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                        <option value="DELIVERED">Delivered</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-extrabold text-xl text-gray-900">Manage Products</h2>
            <button
              onClick={() => handleOpenProductModal(null)}
              className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
          </div>

          {loadingProducts ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader className="h-10 w-10 text-green-600 animate-spin mb-4" />
              <p className="text-gray-500 text-sm font-medium">Fetching products...</p>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-xs font-bold text-gray-500 border-b border-gray-200 uppercase tracking-wider">
                      <th className="p-4">Product</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Size</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50/50">
                        {/* Name & Img */}
                        <td className="p-4 flex items-center space-x-3">
                          <div className="h-10 w-10 bg-gray-100 rounded-md overflow-hidden shrink-0">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-400 bg-blue-50">
                                Staple
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="font-semibold text-gray-900 block">{product.name}</span>
                            <span className="text-xs text-gray-400 line-clamp-1 max-w-[200px]">{product.description}</span>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-blue-900 bg-blue-50">
                            {product.category}
                          </span>
                        </td>

                        {/* Size */}
                        <td className="p-4 font-medium text-gray-700">
                          {product.unitSize} {product.unit}
                        </td>

                        {/* Price */}
                        <td className="p-4 font-bold text-gray-950">₹{Number(product.price).toFixed(2)}</td>

                        {/* Stock */}
                        <td className="p-4">
                          <div className="flex items-center space-x-1.5">
                            <span className={`text-xs font-bold ${
                              product.stockQuantity <= 0
                                ? 'text-red-600'
                                : product.stockQuantity <= 5
                                ? 'text-amber-600'
                                : 'text-gray-700'
                            }`}>
                              {product.stockQuantity}
                            </span>
                            {product.stockQuantity <= 5 && (
                              <span className={`text-[9px] font-bold px-1 rounded-sm ${
                                product.stockQuantity <= 0
                                  ? 'bg-red-50 text-red-600 border border-red-100'
                                  : 'bg-amber-50 text-amber-700 border border-amber-100'
                              }`}>
                                {product.stockQuantity <= 0 ? 'OUT' : 'LOW'}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-right">
                          <div className="inline-flex space-x-2">
                            <button
                              onClick={() => handleOpenProductModal(product)}
                              className="p-1 text-gray-500 hover:text-green-700 transition-colors"
                              title="Edit Product"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-1 text-gray-500 hover:text-red-600 transition-colors"
                              title="Delete Product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PRODUCT FORM MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden border border-gray-200 shadow-xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-900 text-lg">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleProductSubmit} className="p-6 space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Honey Crisp Apples"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  required
                  rows="2"
                  placeholder="Details about product size, source, organic quality..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Price / Stock Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                    Discount Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="260.00"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="300.00"
                    value={prodOriginalPrice}
                    onChange={(e) => setProdOriginalPrice(e.target.value)}
                    className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="50"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {/* Category / Image Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                    Category
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider font-medium">
                    Image URL or Upload Photo
                  </label>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="https://example.com/image.jpg"
                      value={prodImageUrl}
                      onChange={(e) => setProdImageUrl(e.target.value)}
                      className="w-full py-1.5 px-3 border border-gray-300 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                    />
                    <div className="flex items-center space-x-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="text-[10px] text-gray-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                      />
                      {uploadingImage && <span className="text-[10px] text-gray-500 animate-pulse">Uploading...</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Weight Size / Unit Type / Bulk Discount Grid */}
              <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                    Unit Size
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="10.0"
                    value={prodUnitSize}
                    onChange={(e) => setProdUnitSize(e.target.value)}
                    className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
                    Unit Type
                  </label>
                  <select
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                  >
                    <option value="kg">kg</option>
                    <option value="litre">litre</option>
                    <option value="pack">pack</option>
                    <option value="bottle">bottle</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="bulkDiscount"
                    checked={prodBulkDiscount}
                    onChange={(e) => setProdBulkDiscount(e.target.checked)}
                    className="h-4.5 w-4.5 text-blue-900 border-gray-300 rounded-sm focus:ring-blue-900"
                  />
                  <label htmlFor="bulkDiscount" className="text-xs font-bold text-gray-700 cursor-pointer">
                    Bulk Discount?
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="px-4 py-2 bg-blue-900 hover:bg-blue-950 disabled:bg-blue-900/50 text-white rounded-lg font-bold text-xs flex items-center space-x-1 cursor-pointer"
                >
                  {submittingProduct && <Loader className="h-3 w-3 animate-spin" />}
                  <span>Save Product</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
