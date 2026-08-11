import { api } from '../../../services/api.client';
import type { Category } from '../../../types';

export const categoryService = {
  list: () => api.get<{ categories: Category[] }>('/categories'),
  getBySlug: (slug: string) => api.get<{ category: Category }>(`/categories/${slug}`),
};