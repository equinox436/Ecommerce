import { useState, useCallback } from 'react';
import { productService } from '../../services/product.service';
import { useToastStore } from '../../store/toast.store';
import type { Product } from '../../types/product';

interface UseUpdateProductOptions {
  id: string;
}

interface UseUpdateProductReturn {
  update: (formData: FormData) => Promise<Product>;
  loading: boolean;
  error: string;
  reset: () => void;
}

export function useUpdateProduct({ id }: UseUpdateProductOptions): UseUpdateProductReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const addToast = useToastStore((s) => s.addToast);

  const update = useCallback(async (formData: FormData): Promise<Product> => {
    setLoading(true);
    setError('');
    try {
      const result = await productService.update(id, formData);
      addToast({ message: 'Product updated successfully', type: 'success' });
      return result.product;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update product';
      setError(message);
      addToast({ message: 'Failed to update product', type: 'error' });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  const reset = useCallback(() => {
    setError('');
  }, []);

  return {
    update,
    loading,
    error,
    reset,
  };
}