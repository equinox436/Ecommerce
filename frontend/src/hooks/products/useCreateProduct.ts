import { useState, useCallback } from 'react';
import { productService } from '../../services/product.service';
import { useToastStore } from '../../store/toast.store';
import type { Product } from '../../types/product';

interface UseCreateProductReturn {
  create: (formData: FormData) => Promise<Product>;
  loading: boolean;
  error: string;
  reset: () => void;
}

export function useCreateProduct(): UseCreateProductReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const addToast = useToastStore((s) => s.addToast);

  const create = useCallback(async (formData: FormData): Promise<Product> => {
    setLoading(true);
    setError('');
    try {
      const result = await productService.create(formData);
      addToast({ message: 'Product created successfully', type: 'success' });
      return result.product;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create product';
      setError(message);
      addToast({ message: 'Failed to create product', type: 'error' });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const reset = useCallback(() => {
    setError('');
  }, []);

  return {
    create,
    loading,
    error,
    reset,
  };
}