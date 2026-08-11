import { api } from '../../../services/api.client';

export const cartService = {
  get: () => api.get('/cart'),
  addItem: (productId: string, quantity = 1) =>
    api.post('/cart/items', { productId, quantity }),
  updateItem: (productId: string, quantity: number) =>
    api.put(`/cart/items/${productId}`, { quantity }),
  removeItem: (productId: string) =>
    api.delete(`/cart/items/${productId}`),
  clear: () => api.delete('/cart'),
};
