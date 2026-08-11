import { api } from '../../../services/api.client';

export const reviewService = {
  getByProduct: (productId: string) =>
    api.get(`/reviews/product/${productId}`),
  create: (data: { productId: string; rating: number; title: string; comment: string }) =>
    api.post('/reviews', data),
};
