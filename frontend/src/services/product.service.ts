// ============================================================
// Product Service — single source of truth for product API calls
// ============================================================

import { api } from './api.client';
import type { Product } from '../types/product';

export interface ProductListResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ProductSearchResponse {
  suggestions: string[];
  products: Product[];
}

export const productService = {
  /**
   * List products with optional filters
   */
  async list(params?: Record<string, string | number>): Promise<ProductListResponse> {
    const { data } = await api.get('/products', { params });
    return data;
  },

  /**
   * Get single product by ID
   */
  async get(id: string): Promise<{ product: Product }> {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  /**
   * Create a new product with images
   * Uses FormData for multipart upload
   */
  async create(formData: FormData): Promise<{ product: Product }> {
    const { data } = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  /**
   * Update a product with optional image changes
   * Uses FormData for multipart upload
   */
  async update(id: string, formData: FormData): Promise<{ product: Product }> {
    const { data } = await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  /**
   * Delete a product (soft delete)
   */
  async delete(id: string): Promise<{ message: string }> {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },

  /**
   * Get featured products
   */
  async getFeatured(limit: number = 20): Promise<{ products: Product[] }> {
    const { data } = await api.get('/products/featured', { params: { limit } });
    return data;
  },

  /**
   * Get trending products
   */
  async getTrending(limit: number = 20): Promise<{ products: Product[] }> {
    const { data } = await api.get('/products/trending', { params: { limit } });
    return data;
  },

  /**
   * Get product deals
   */
  async getDeals(limit: number = 20): Promise<{ products: Product[] }> {
    const { data } = await api.get('/products/deals', { params: { limit } });
    return data;
  },

  /**
   * Get new arrivals
   */
  async getNewArrivals(limit: number = 20): Promise<{ products: Product[] }> {
    const { data } = await api.get('/products/new-arrivals', { params: { limit } });
    return data;
  },

  /**
   * Search products
   */
  async search(q: string, limit: number = 10): Promise<ProductSearchResponse> {
    const { data } = await api.get('/products/search', { params: { q, limit } });
    return data;
  },
};