import { api } from '../../../services/api.client';

export const orderService = {
  list: () => api.get('/orders'),
  get: (id: string) => api.get(`/orders/${id}`),
  create: (data: { shippingAddress: unknown; paymentMethod: string }) =>
    api.post('/orders', data),
};
