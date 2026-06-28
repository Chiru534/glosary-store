import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add auth token dynamically
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const api = {
  // Auth
  login: async (loginId, password) => {
    const response = await client.post('/auth/login', { loginId, password });
    return response.data;
  },
  register: async (name, email, mobile, password) => {
    const response = await client.post('/auth/register', { name, email, mobile, password });
    return response.data;
  },

  // Cart
  getCart: async () => {
    const response = await client.get('/cart');
    return response.data;
  },
  syncCart: async (cartItems) => {
    const response = await client.post('/cart/sync', cartItems);
    return response.data;
  },
  addToCart: async (productId, quantity) => {
    const response = await client.post('/cart', { productId, quantity });
    return response.data;
  },
  removeFromCart: async (productId) => {
    const response = await client.delete(`/cart/${productId}`);
    return response.data;
  },
  clearCart: async () => {
    const response = await client.delete('/cart');
    return response.data;
  },

  // Products
  getProducts: async (category) => {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    const response = await client.get(`/products${query}`);
    return response.data;
  },
  createProduct: async (productData) => {
    const response = await client.post('/products', productData);
    return response.data;
  },
  uploadProductImage: async (formData) => {
    const response = await client.post('/products/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  updateProduct: async (id, productData) => {
    const response = await client.put(`/products/${id}`, productData);
    return response.data;
  },
  deleteProduct: async (id) => {
    const response = await client.delete(`/products/${id}`);
    return response.data;
  },

  // Orders
  createOrder: async (orderData) => {
    const response = await client.post('/orders', orderData);
    return response.data;
  },
  getOrders: async () => {
    const response = await client.get('/orders');
    return response.data;
  },
  getMyOrders: async () => {
    const response = await client.get('/orders/my-orders');
    return response.data;
  },
  updateOrderStatus: async (id, status) => {
    const response = await client.put(`/orders/${id}/status`, { status });
    return response.data;
  },
  getOrder: async (id) => {
    const response = await client.get(`/orders/${id}`);
    return response.data;
  },
  shareOrderLocation: async (orderId, latitude, longitude) => {
    const response = await client.post(`/orders/${orderId}/location`, { latitude, longitude });
    return response.data;
  },
};
