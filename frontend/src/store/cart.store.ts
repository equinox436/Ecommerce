import { create } from 'zustand';
import type { Cart } from '../types';
import { cartService } from '../features/cart/services/cart.service';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isLoading: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const { data } = await cartService.get();
      set({ cart: data.cart, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addItem: async (productId, quantity = 1) => {
    const { data } = await cartService.addItem(productId, quantity);
    set({ cart: data.cart });
  },

  removeItem: async (productId) => {
    const { data } = await cartService.removeItem(productId);
    set({ cart: data.cart });
  },
}));
