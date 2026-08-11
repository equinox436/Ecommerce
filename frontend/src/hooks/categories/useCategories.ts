import { useState, useEffect, useCallback, useMemo } from 'react';
import { categoryService } from '../../features/categories/services/category.service';
import type { Category } from '../../types';

interface UseCategoriesOptions {
  search?: string;
  sortBy?: 'name-asc' | 'name-desc' | 'product-count' | 'featured';
  enabled?: boolean;
}

interface UseCategoriesReturn {
  categories: Category[];
  filteredCategories: Category[];
  loading: boolean;
  error: string;
  totalCount: number;
  refresh: () => Promise<void>;
  retry: () => Promise<void>;
}

export function useCategories(options: UseCategoriesOptions = {}): UseCategoriesReturn {
  const { search = '', sortBy = 'featured', enabled = true } = options;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await categoryService.list();
      setCategories(data.categories);
    } catch {
      setError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) {
      fetchCategories();
    }
  }, [enabled, fetchCategories]);

  const filteredCategories = useMemo(() => {
    let result = [...categories];

    // Filter by search
    if (search) {
      result = result.filter((cat) =>
        cat.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Sort
    switch (sortBy) {
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'product-count':
        // Assuming we have productCount, otherwise sort by name
        result.sort((a, b) => (b.sortOrder || 0) - (a.sortOrder || 0));
        break;
      case 'featured':
      default:
        result.sort((a, b) => {
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return (a.sortOrder || 0) - (b.sortOrder || 0);
        });
        break;
    }

    return result;
  }, [categories, search, sortBy]);

  const retry = useCallback(async () => {
    await fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    filteredCategories,
    loading,
    error,
    totalCount: categories.length,
    refresh: fetchCategories,
    retry,
  };
}