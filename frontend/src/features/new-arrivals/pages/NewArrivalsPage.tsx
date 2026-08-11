import { useEffect, useState } from 'react';
import { ProductCard } from '../../../components/Products/ProductCard';
import { productService } from '../../products/services/product.service';
import type { Product } from '../../../types';

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadNewArrivals();
  }, []);

  async function loadNewArrivals() {
    setLoading(true);
    setError('');
    try {
      const { data } = await productService.getNewArrivals(20);
      setProducts(data.products);
    } catch {
      setError('Failed to load new arrivals');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">New Arrivals</h1>
        <p className="text-gray-600">Be the first to discover our latest products</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-600">{error}</p>
          <button onClick={loadNewArrivals} className="mt-2 text-sm text-red-700 underline">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-xl animate-pulse h-80" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">No new arrivals yet</p>
          <p className="text-gray-400 text-sm mt-2">Check back soon for the latest products!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}