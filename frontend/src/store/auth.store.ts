import { create } from 'zustand';
import type { User } from '../types';
import { authService } from '../features/auth/services/auth.service';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,

  setUser: (user) => set({ user }),

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // Even if the server call fails, drop the local user.
    }
    set({ user: null });
  },

  // Auth state lives in httpOnly cookies; ask the server who we are.
  fetchUser: async () => {
    try {
      const { data } = await authService.me();
      set({ user: data.user, isLoading: false });
    } catch {
      set({ user: null, isLoading: false });
    }
  },
}));
