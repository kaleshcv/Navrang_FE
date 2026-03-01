import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    // Don't set default Content-Type - let axios handle it based on data type
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Set Content-Type for non-FormData requests
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      // Optionally redirect to login
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data: any) => api.post('/users/register', data),
  login: (data: any) => api.post('/users/login', data),
  getProfile: (userId: string) => api.get(`/users/profile/${userId}`),
  updateProfile: (userId: string, data: any) => api.put(`/users/profile/${userId}`, data),
  addToWishlist: (userId: string, productId: string) =>
    api.post(`/users/wishlist/${userId}`, { productId }),
  removeFromWishlist: (userId: string, productId: string) =>
    api.delete(`/users/wishlist/${userId}`, { data: { productId } }),
};

// Product APIs
export const productAPI = {
  getAll: (filters?: any) => api.get('/products', { params: filters }),
  getById: (id: string) => api.get(`/products/${id}`),
  getCategories: () => api.get('/products/categories'),
  searchSuggestions: (query: string) => api.get('/products/search/suggestions', { params: { q: query } }),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  uploadImages: (files: File[]) => {
    console.log('uploadImages: Creating FormData with', files.length, 'files');
    const formData = new FormData();
    files.forEach((file, index) => {
      console.log(`uploadImages: Adding file ${index}:`, file.name, `(${file.size} bytes)`);
      formData.append('images', file);
    });
    
    console.log('uploadImages: Sending request to /products/upload/images');
    return api.post('/products/upload/images', formData);
  },
};

// Cart APIs
export const cartAPI = {
  getCart: (userId: string) => api.get(`/cart/${userId}`),
  addToCart: (userId: string, data: any) => api.post(`/cart/${userId}`, data),
  updateItem: (userId: string, data: any) => api.put(`/cart/${userId}`, data),
  removeItem: (userId: string, productId: string) =>
    api.delete(`/cart/${userId}/item`, { data: { productId } }),
  clearCart: (userId: string) => api.delete(`/cart/${userId}`),
};

// Order APIs
export const orderAPI = {
  create: (userId: string, data: any) => api.post(`/orders/${userId}`, data),
  getById: (orderId: string) => api.get(`/orders/${orderId}`),
  getUserOrders: (userId: string) => api.get(`/orders/user/${userId}`),
  updateStatus: (orderId: string, status: string) =>
    api.put(`/orders/${orderId}`, { status }),
  getAllOrders: () => api.get('/orders/admin/all'),
};

// Payment APIs
export const paymentAPI = {
  initiatePayment: (data: any) => api.post('/payments/initiate', data),
  verifyPayment: (data: any) => api.post('/payments/verify', data),
};

// Review APIs
export const reviewAPI = {
  getProductReviews: (productId: string) => api.get(`/reviews/product/${productId}`),
  addReview: (productId: string, data: any) => api.post(`/reviews/product/${productId}`, data),
  deleteReview: (reviewId: string) => api.delete(`/reviews/${reviewId}`),
  checkEligibility: (productId: string) => api.get(`/reviews/product/${productId}/eligibility`),
};

export default api;
