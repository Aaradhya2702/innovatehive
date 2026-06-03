import { create } from 'zustand';
import api from '../services/api';

const stored = localStorage.getItem('ih_user');
const storedUser = stored ? JSON.parse(stored) : null;
const storedToken = localStorage.getItem('ih_token');

const useAuthStore = create((set) => ({
  user: storedUser,
  token: storedToken,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('ih_token', data.token);
      localStorage.setItem('ih_user', JSON.stringify(data));
      set({ user: data, token: data.token, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  logout: () => {
    localStorage.removeItem('ih_token');
    localStorage.removeItem('ih_user');
    set({ user: null, token: null });
  },

  updateUser: (updates) => {
    set((state) => {
      const updated = { ...state.user, ...updates };
      localStorage.setItem('ih_user', JSON.stringify(updated));
      return { user: updated };
    });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
