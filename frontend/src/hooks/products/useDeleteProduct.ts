import { useState, useCallback } from 'react';
import { productService } from '../../services/product.service';
import { useToastStore } from '../../store/toast.store';

interface UseDeleteProductReturn {
  delete: (id: string) => Promise<void>;
  loading: boolean;
  error: string;
  reset: () => void;
}

export function useDeleteProduct(): UseDeleteProductReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const addToast = useToastStore((s) => s.addToast);

  const deleteProduct = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      await productService.delete(id);
      addToast({ message: 'Product deleted successfully', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete product';
      setError(message);
      addToast({ message: 'Failed to delete product', type: 'error' });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const reset = useCallback(() => {
    setError('');
  }, []);

  return {
    delete: deleteProduct,
    loading,
    error,
    reset,
  };
}

