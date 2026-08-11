import { useState, useEffect, useCallback } from 'react';
import { productService } from '../../services/product.service';
import { useToastStore } from '../../store/toast.store';
import type { Product } from '../../types/product';

interface UseProductOptions {
  id?: string;
  enabled?: boolean;
}

interface UseProductReturn {
  product: Product | null;
  loading: boolean;
  error: string;
  refetch: () => Promise<void>;
}

export function useProduct({ id, enabled = true }: UseProductOptions = {}): UseProductReturn {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const addToast = useToastStore((s) => s.addToast);

  const fetchProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const result = await productService.get(id);
      setProduct(result.product);
    } catch {
      setError('Failed to load product');
      addToast({ message: 'Failed to load product', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    if (enabled) {
      fetchProduct();
    }
  }, [enabled, fetchProduct]);

  return {
    product,
    loading,
    error,
    refetch: fetchProduct,
  };
}