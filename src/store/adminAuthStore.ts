import { create } from 'zustand';
import { authAPI } from '../utils/api';

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'super_admin';
}

interface AdminAuthStore {
  admin: AdminUser | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
  clearError: () => void;
}

export const useAdminAuth = create<AdminAuthStore>((set) => ({
  admin: null,
  token: null,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login({ email, password });
      const { token, user } = response.data;

      // Check if user is admin
      if (user.role !== 'admin' && user.role !== 'super_admin') {
        throw new Error('Access denied. Admin privileges required.');
      }

      localStorage.setItem('authToken', token);
      localStorage.setItem('admin', JSON.stringify(user));
      set({
        token,
        admin: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role || 'admin',
        },
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('admin');
    set({ admin: null, token: null, error: null });
  },

  checkAuth: () => {
    const token = localStorage.getItem('authToken');
    const adminStr = localStorage.getItem('admin');
    if (token && adminStr) {
      try {
        const admin = JSON.parse(adminStr);
        set({ token, admin });
      } catch {
        localStorage.removeItem('authToken');
        localStorage.removeItem('admin');
      }
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
