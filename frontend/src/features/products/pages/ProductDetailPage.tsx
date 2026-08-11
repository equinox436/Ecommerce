import { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productService } from '../services/product.service';
import { reviewService } from '../../reviews/services/review.service';
import { useRequireAuth } from '../../../hooks/useRequireAuth';
import { useCartStore } from '../../../store/cart.store';
import { useAuthStore } from '../../../store/auth.store';
import LoginModal from '../../../components/common/LoginModal';
import type { Review } from '../../../types';
import type { Product } from '../../../types/product';
import { formatNpr } from '../../../utils/currency';
import { getSortedImages } from '../../../utils/image';
import { HiStar, HiShoppingCart, HiHeart, HiTruck, HiRefresh, HiShieldCheck } from 'react-icons/hi';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // All useState calls first
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [pendingAddToCart, setPendingAddToCart] = useState(false);
  
  // All useContext/custom hooks
  const { requireAuth, isModalOpen, closeModal } = useRequireAuth();
  const { user } = useAuthStore();
  const { addItem } = useCartStore();

  // All useCallback calls (define before useEffect that uses them)
  const handleAddToCart = useCallback(async (shouldNavigate = true) => {
    if (!product) return;
    
    try {
      setIsAddingToCart(true);
      await addItem(product._id, 1);
      if (shouldNavigate) {
        navigate('/cart');
      }
    } catch (err) {
      console.error('Failed to add to cart:', err);
    } finally {
      setIsAddingToCart(false);
    }
  }, [product, addItem, navigate]);

  const handleAddToCartClick = useCallback(() => {
    if (!product) return;
    
    if (!user) {
      setPendingAddToCart(true);
      requireAuth();
      return;
    }

    handleAddToCart(true);
  }, [product, user, requireAuth, handleAddToCart]);

  // All useEffect calls
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    productService.get(id)
      .then(({ data }) => setProduct(data.product))
      .catch((err) => {
        console.error('Failed to load product:', err);
        setError(err?.response?.data?.message || 'Failed to load product. Please try again.');
      })
      .finally(() => setLoading(false));
    reviewService.getByProduct(id).then(({ data }) => setReviews(data.reviews)).catch((err) => console.error('Reviews error:', err));
  }, [id]);

  useEffect(() => {
    if (!isModalOpen && pendingAddToCart && user && product) {
      setPendingAddToCart(false);
      handleAddToCart(true);
    }
  }, [isModalOpen, pendingAddToCart, user, product, handleAddToCart]);

  // All useMemo calls
  const sortedImages = useMemo(() => getSortedImages(product?.images || []), [product?.images]);
  const hasImages = product?.images && product.images.length > 0;
  const discount = product?.discount || (product?.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);
  const selectedImage = hasImages ? sortedImages[selectedImageIndex] : null;

  // NOW we can do conditional returns
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-square bg-gray-200 rounded-xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded animate-pulse w-3/4" />
            <div className="h-6 bg-gray-200 rounded animate-pulse w-1/2" />
            <div className="h-12 bg-gray-200 rounded animate-pulse w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-600 font-semibold">Error Loading Product</p>
          <p className="text-red-500 text-sm mt-2">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">Product not found. Please check the URL and try again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div>
          <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center mb-4 overflow-hidden">
            {hasImages && selectedImage ? (
              <img 
                src={selectedImage.url} 
                alt={selectedImage.alt || product.name} 
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <span className="text-6xl">📦</span>
            )}
          </div>
          {sortedImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {sortedImages.map((img, idx) => (
                <button
                  key={img.publicId || idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-20 h-20 rounded-lg border-2 flex-shrink-0 overflow-hidden ${
                    selectedImageIndex === idx ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-gray-200'
                  }`}
                >
                  <img 
                    src={img.url} 
                    alt={img.alt || ''} 
                    className="w-full h-full object-cover rounded-lg"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{product.category}</span>
          <h1 className="text-3xl font-bold mt-3">{product.name}</h1>
          
          {/* Rating */}
          <div className="flex items-center gap-2 mt-3">
            <div className="flex">{[...Array(5)].map((_, i) => <HiStar key={i} className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-200'}`} />)}</div>
            <span className="text-sm text-gray-500">({product.reviewCount} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mt-4">
            <span className="text-4xl font-bold text-gray-900">{formatNpr(product.price)}</span>
            {discount > 0 && <span className="text-xl text-gray-400 line-through">{formatNpr(product.originalPrice || product.price * (1 + discount / 100))}</span>}
            {discount > 0 && <span className="px-2 py-1 bg-red-100 text-red-700 text-sm font-semibold rounded">-{discount}%</span>}
          </div>

          <p className="text-gray-700 mt-6">{product.description}</p>

          {/* Stock Status */}
          <div className="mt-4 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${(product.stock ?? 0) > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className={`text-sm ${(product.stock ?? 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {(product.stock ?? 0) > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleAddToCartClick}
              disabled={(product.stock ?? 0) === 0 || isAddingToCart}
              className="flex-1 px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <HiShoppingCart className="w-5 h-5" />
              {isAddingToCart ? 'Adding...' : 'Add to Cart'}
            </button>
            <button className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50">
              <HiHeart className="w-5 h-5" />
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t">
            <div className="text-center">
              <HiTruck className="w-6 h-6 mx-auto text-indigo-600" />
              <p className="text-xs mt-1 text-gray-600">Free Shipping</p>
            </div>
            <div className="text-center">
              <HiRefresh className="w-6 h-6 mx-auto text-indigo-600" />
              <p className="text-xs mt-1 text-gray-600">30-Day Returns</p>
            </div>
            <div className="text-center">
              <HiShieldCheck className="w-6 h-6 mx-auto text-indigo-600" />
              <p className="text-xs mt-1 text-gray-600">Secure Payment</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      {reviews.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Customer Reviews ({reviews.length})</h2>
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="bg-white p-6 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{r.user.name}</span>
                  <span className="text-yellow-500">{'★'.repeat(r.rating)}</span>
                </div>
                <h3 className="font-semibold mt-2">{r.title}</h3>
                <p className="text-gray-600 mt-1">{r.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {isModalOpen && <LoginModal isOpen={isModalOpen} onClose={closeModal} />}
    </div>
  );
}
