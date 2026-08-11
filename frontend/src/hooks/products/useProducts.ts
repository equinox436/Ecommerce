import { useState, useEffect, useCallback } from 'react';
import { productService } from '../../services/product.service';
import { useToastStore } from '../../store/toast.store';
import type { Product } from '../../types/product';

interface UseProductsOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  isPublished?: string;
  isFeatured?: string;
  isTrending?: string;
  inStock?: string;
  sortBy?: string;
  enabled?: boolean;
}

interface UseProductsReturn {
  products: Product[];
  loading: boolean;
  error: string;
  page: number;
  totalPages: number;
  totalRecords: number;
  setPage: (p: number) => void;
  refresh: () => Promise<void>;
  retry: () => Promise<void>;
}

export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const {
    page = 1,
    limit = 20,
    search,
    category,
    brand,
    isPublished,
    isFeatured,
    isTrending,
    inStock,
    sortBy = 'newest',
    enabled = true,
  } = options;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(page);
  const setPage = useCallback((p: number) => setCurrentPage(p), []);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const addToast = useToastStore((s) => s.addToast);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string | number> = {
        page: currentPage,
        limit,
        sortBy: sortBy as any,
      };
      if (search) params.search = search;
      if (category) params.category = category;
      if (brand) params.brand = brand;
      if (isPublished) params.isPublished = isPublished;
      if (isFeatured) params.isFeatured = isFeatured;
      if (isTrending) params.isTrending = isTrending;
      if (inStock) params.inStock = inStock;

      const result = await productService.list(params);
      setProducts(result.products);
      setTotalPages(result.pagination.pages);
      setTotalRecords(result.pagination.total);
    } catch (err) {
      setError('Failed to load products');
      addToast({ message: 'Failed to load products', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [currentPage, limit, search, category, brand, isPublished, isFeatured, isTrending, inStock, sortBy, addToast]);

  useEffect(() => {
    if (enabled) {
      fetchProducts();
    }
  }, [enabled, fetchProducts]);

  const retry = useCallback(async () => {
    await fetchProducts();
    addToast({ message: 'Retrying...', type: 'info' });
  }, [fetchProducts, addToast]);

  return {
    products,
    loading,
    error,
    page: currentPage,
    totalPages,
    totalRecords,
    setPage,
    refresh: fetchProducts,
    retry,
  };
}