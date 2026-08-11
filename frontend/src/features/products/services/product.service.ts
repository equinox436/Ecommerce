import { api } from '../../../services/api.client';

export const productService = {
  list: (params?: Record<string, string | number>) =>
    api.get('/products', { params }),
  get: (id: string) => api.get(`/products/${id}`),
  getDeals: () => api.get('/products/deals'),
  getTrending: (limit?: number) => api.get('/products/trending', { params: { limit } }),
  getRecommended: (limit?: number) => api.get('/products/recommended', { params: { limit } }),
  getNewArrivals: (limit?: number) => api.get('/products/new-arrivals', { params: { limit } }),
  getFeatured: (limit?: number) => api.get('/products/featured', { params: { limit } }),
  search: (q: string, limit?: number) => api.get('/products/search', { params: { q, limit } }),
};