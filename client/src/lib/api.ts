/**
 * REST API Client
 * Production-ready API client for connecting to a real backend
 * 
 * Environment Variables:
 * - VITE_API_URL: Base URL for the API (e.g., https://api.example.com)
 */

import axios, { AxiosInstance, AxiosError } from 'axios';

// Get API base URL from environment
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Include cookies in requests
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clear auth token and redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// ============================================================================
// AUTH API ENDPOINTS
// ============================================================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    email: string;
    name: string;
    role: 'admin' | 'user';
    balance: number;
  };
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface RegisterResponse {
  message: string;
  user: {
    id: number;
    email: string;
    name: string;
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export const authAPI = {
  login: (data: LoginRequest) =>
    apiClient.post<LoginResponse>('/auth/login', data),

  register: (data: RegisterRequest) =>
    apiClient.post<RegisterResponse>('/auth/register', data),

  logout: () =>
    apiClient.post('/auth/logout'),

  me: () =>
    apiClient.get('/auth/me'),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient.post('/auth/forgot-password', data),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient.post('/auth/reset-password', data),

  verifyEmail: (token: string) =>
    apiClient.post('/auth/verify-email', { token }),
};

// ============================================================================
// USER API ENDPOINTS
// ============================================================================

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'user';
  balance: number;
  isEmailVerified: boolean;
  createdAt: string;
}

export const userAPI = {
  getProfile: () =>
    apiClient.get<User>('/users/profile'),

  updateProfile: (data: Partial<User>) =>
    apiClient.put<User>('/users/profile', data),

  getBalance: () =>
    apiClient.get<{ balance: number }>('/users/balance'),

  addBalance: (amount: number) =>
    apiClient.post('/users/balance', { amount }),
};

// ============================================================================
// PRODUCT API ENDPOINTS
// ============================================================================

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
}

export interface Product {
  id: number;
  categoryId: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl?: string;
  stock: number;
  createdAt: string;
}

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  product?: Product;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total: number;
}

export const productAPI = {
  // Categories
  getCategories: () =>
    apiClient.get<Category[]>('/products/categories'),

  getCategory: (id: number) =>
    apiClient.get<Category>(`/products/categories/${id}`),

  // Products
  getProducts: (params?: { categoryId?: number; page?: number; limit?: number }) =>
    apiClient.get<{ items: Product[]; total: number }>('/products', { params }),

  getProduct: (id: number) =>
    apiClient.get<Product>(`/products/${id}`),

  searchProducts: (query: string) =>
    apiClient.get<Product[]>('/products/search', { params: { q: query } }),
};

// ============================================================================
// CART API ENDPOINTS
// ============================================================================

export interface AddToCartRequest {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export const cartAPI = {
  getCart: () =>
    apiClient.get<Cart>('/cart'),

  addItem: (data: AddToCartRequest) =>
    apiClient.post<Cart>('/cart/items', data),

  updateItem: (itemId: number, data: UpdateCartItemRequest) =>
    apiClient.put<Cart>(`/cart/items/${itemId}`, data),

  removeItem: (itemId: number) =>
    apiClient.delete<Cart>(`/cart/items/${itemId}`),

  clear: () =>
    apiClient.delete<void>('/cart'),
};

// ============================================================================
// ORDER API ENDPOINTS
// ============================================================================

export interface Order {
  id: number;
  userId: number;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  items: { productId: number; quantity: number }[];
  totalAmount: number;
}

export const orderAPI = {
  getOrders: () =>
    apiClient.get<Order[]>('/orders'),

  getOrder: (id: number) =>
    apiClient.get<Order>(`/orders/${id}`),

  createOrder: (data: CreateOrderRequest) =>
    apiClient.post<Order>('/orders', data),

  cancelOrder: (id: number) =>
    apiClient.post(`/orders/${id}/cancel`),
};

// ============================================================================
// ADMIN API ENDPOINTS
// ============================================================================

export const adminAPI = {
  // Categories
  createCategory: (data: Partial<Category>) =>
    apiClient.post<Category>('/admin/categories', data),

  updateCategory: (id: number, data: Partial<Category>) =>
    apiClient.put<Category>(`/admin/categories/${id}`, data),

  deleteCategory: (id: number) =>
    apiClient.delete(`/admin/categories/${id}`),

  // Products
  createProduct: (data: Partial<Product>) =>
    apiClient.post<Product>('/admin/products', data),

  updateProduct: (id: number, data: Partial<Product>) =>
    apiClient.put<Product>(`/admin/products/${id}`, data),

  deleteProduct: (id: number) =>
    apiClient.delete(`/admin/products/${id}`),

  // Users
  getUsers: () =>
    apiClient.get<User[]>('/admin/users'),

  updateUser: (id: number, data: Partial<User>) =>
    apiClient.put<User>(`/admin/users/${id}`, data),

  deleteUser: (id: number) =>
    apiClient.delete(`/admin/users/${id}`),

  // Orders
  getOrders: () =>
    apiClient.get<Order[]>('/admin/orders'),

  updateOrderStatus: (id: number, status: Order['status']) =>
    apiClient.put(`/admin/orders/${id}`, { status }),
};

// ============================================================================
// ERROR HANDLING
// ============================================================================

export interface APIError {
  message: string;
  code?: string;
  status?: number;
}

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || 'An error occurred';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unknown error occurred';
};

export default apiClient;
