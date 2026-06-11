import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_BACKEND_URL ?? ''
export const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

console.log('Admin API base URL:', API_BASE_URL || 'using Vite proxy')

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
})

// automatic refresh token logic
api.interceptors.response.use(
  response => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response) {
      const isRefreshRequest = originalRequest.url?.includes('/api/auth/refresh');

      // do not attempt refresh for the refresh endpoint itself
      if (error.response.status === 401 && !originalRequest._retry && !isRefreshRequest) {
        originalRequest._retry = true;
        try {
          await api.post('/api/auth/refresh');
          return api(originalRequest);
        } catch (refreshError) {
          // not able to refresh, redirect to login
          if (window.location.pathname !== '/login') {
            window.location.href = '/login?redirect=' + window.location.pathname;
          }
          return Promise.reject(refreshError);
        }
      }

      if (error.response.status === 403) {
        console.error('Access forbidden:', error.response.data?.message);
      }

      console.error('API Error:', {
        status: error.response.status,
        message: error.response.data?.message,
        endpoint: error.config?.url
      });
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  logout: () => api.post('/api/auth/logout'),
  me: () => api.get('/api/auth/me'),
  refresh: () => api.post('/api/auth/refresh')
}

export const dashboardAPI = {
  getStats: () => api.get('/api/dashboard/stats'),
  getRecentOrders: () => api.get('/api/dashboard/recent-orders'),
  getMonthlySales: () => api.get('/api/dashboard/monthly-sales')
}

export const productAPI = {
  getAll: (params) => api.get('/api/products', { params }),
  getById: (id) => api.get(`/api/products/${id}`),
  search: (query, params) => api.get(`/api/products/search?q=${encodeURIComponent(query)}`, { params }),
  create: (data) => api.post('/api/products', data),
  update: (id, data) => api.put(`/api/products/${id}`, data),
  delete: (id) => api.delete(`/api/products/${id}`),
  upload: (formData) => api.post('/api/products/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const orderAPI = {
  getAll: () => api.get('/api/orders'),
  getById: (id) => api.get(`/api/orders/${id}`),
  updateStatus: (id, payload) => api.put(`/api/orders/${id}/status`, payload),
  sendNotification: (id) => api.post(`/api/orders/${id}/notify`)
}

export const userAPI = {
  getAll: () => api.get('/api/users'),
  getById: (id) => api.get(`/api/users/${id}`),
  updateUser: (id, data) => api.put(`/api/users/${id}`, data),
  deleteUser: (id) => api.delete(`/api/users/${id}`),
  blockUser: (id) => api.put(`/api/users/${id}/block`)
}

export const materialAPI = {
  getAll: (params) => api.get('/api/materials', { params }),
  getById: (id) => api.get(`/api/materials/${id}`),
  create: (data) => api.post('/api/materials', data),
  update: (id, data) => api.put(`/api/materials/${id}`, data),
  delete: (id) => api.delete(`/api/materials/${id}`)
}

export default api
