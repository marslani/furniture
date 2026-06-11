import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api';

export const SOCKET_URL =
  API_BASE_URL.replace('/api', '');

export const API_HOST = API_BASE_URL.replace(/\/api\/?$/, '');

export const getMediaUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  if (path.startsWith('/')) return `${API_HOST}${path}`;
  return `${API_HOST}/${path}`;
};

console.log('Frontend API base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  refresh: () => api.post('/auth/refresh'),
  register: (data) => api.post('/users/register', data)
};

export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  search: (query) => api.get('/products/search', { params: { q: query } })
};

export const orderAPI = {
  create: (orderData) => api.post('/orders', orderData),
  uploadReceipt: (formData) => api.post('/orders/upload-receipt', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getById: (id) => api.get(`/orders/${id}`),
  getAll: (params) => api.get('/orders', { params })
  ,
  delete: (id) => api.delete(`/orders/${id}`)
};

export const userAPI = {
  register: (userData) => api.post('/users/register', userData),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  getCart: () => api.get('/users/cart'),
  updateCart: (cartItems) => api.put('/users/cart', { cartItems }),
  getWishlist: () => api.get('/users/wishlist'),
  updateWishlist: (wishlistItems) => api.put('/users/wishlist', { wishlistItems })
};

export const categoryAPI = {
  getAll: () => api.get('/categories')
};

export const colorAPI = {
  getAll: () => api.get('/categories/colors')
};

export const materialAPI = {
  getAll: (params) => api.get('/materials', { params }),
  getById: (id) => api.get(`/materials/${id}`)
};

export const aiDesignerAPI = {
  create: async (data) => {
    const response = await api.post('/ai-designer', data);
    return response;
  }
};

export default api;