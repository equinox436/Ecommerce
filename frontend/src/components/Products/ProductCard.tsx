import { memo, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiHeart,
  HiShoppingCart,
  HiEye,
  HiStar,
  HiTruck,
  HiPhotograph,
} from 'react-icons/hi';

import { useRequireAuth } from '../../hooks/useRequireAuth';
import LoginModal from '../common/LoginModal';
import { getPrimaryImageUrl } from '../../utils/image';
import type { Product } from '../../types/product';

interface ProductCardProps {
  product: Product;
  index?: number;
}

function ProductCardComponent({
  product,
  index = 0,
}: ProductCardProps) {
  const { requireAuth, isModalOpen, closeModal } = useRequireAuth();

  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const primaryImageUrl = useMemo(() => {
    try {
      return getPrimaryImageUrl(product.images);
    } catch {
      return '';
    }
  }, [product.images]);

  const hasImage =
    Boolean(primaryImageUrl) &&
    Boolean(product.images?.length) &&
    !imageError;

  const discount =
    product.discountPercentage ||
    product.discount ||
    (product.originalPrice
      ? Math.round(
          ((product.originalPrice - product.price) /
            product.originalPrice) *
            100
        )
      : 0);

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <HiStar
        key={i}
        className={`w-3.5 h-3.5 ${
          i < Math.floor(rating)
            ? 'text-yellow-400'
            : 'text-gray-200'
        }`}
      />
    ));
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{
          once: true,
          margin: '-30px',
        }}
        transition={{
          delay: index * 0.05,
          duration: 0.4,
        }}
        className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-gray-100/50 hover:border-indigo-100 transition-all duration-300"
      >
        {/* ================= IMAGE ================= */}
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          {/* Loading Placeholder */}
          {hasImage && !imageLoaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-100 animate-pulse">
              <HiPhotograph className="w-10 h-10 text-gray-300" />
            </div>
          )}

          {/* Product Image */}
          {hasImage ? (
            <img
              src={primaryImageUrl}
              alt={
                product.images?.[0]?.alt ||
                product.name
              }
              className={`w-full h-full object-cover transition-all duration-500 ${
                imageLoaded
                  ? 'opacity-100 group-hover:scale-105'
                  : 'opacity-0'
              }`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={handleImageError}
            />
          ) : (
            /* Image Fallback */
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
              <HiPhotograph className="w-12 h-12 text-gray-300 mb-2" />

              <span className="text-xs text-gray-400">
                No image available
              </span>
            </div>
          )}

          {/* ================= BADGES ================= */}

          {/* Discount */}
          {discount > 0 && (
            <div className="absolute top-3 left-3 z-20 px-2.5 py-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold rounded-lg shadow-lg">
              -{discount}%
            </div>
          )}

          {/* Featured */}
          {product.isFeatured && (
            <div
              className={`absolute left-3 z-20 px-2.5 py-1 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs font-bold rounded-lg shadow-lg ${
                discount > 0 ? 'top-11' : 'top-3'
              }`}
            >
              Featured
            </div>
          )}

          {/* ================= QUICK ACTIONS ================= */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-2">
            {/* Wishlist */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                requireAuth();
              }}
              className="p-2 rounded-xl bg-white/90 backdrop-blur-sm text-gray-400 hover:text-red-500 hover:bg-red-50 shadow-sm transition-all"
              aria-label="Add to wishlist"
            >
              <HiHeart className="w-4 h-4" />
            </button>

            {/* Quick View */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                requireAuth();
              }}
              className="p-2 bg-white/90 backdrop-blur-sm rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 shadow-sm transition-all"
              aria-label="Quick view"
            >
              <HiEye className="w-4 h-4" />
            </button>
          </div>

          {/* ================= QUICK ADD ================= */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-3 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                requireAuth();
              }}
              className="w-full py-2.5 bg-white text-gray-900 rounded-xl text-sm font-semibold hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <HiShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
          </div>
        </div>

        {/* ================= PRODUCT INFO ================= */}
        <div className="p-4">
          {/* Category + Brand */}
          <div className="mb-2 flex flex-wrap gap-1">
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {product.category}
            </span>

            {product.brand && (
              <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                {product.brand}
              </span>
            )}
          </div>

          {/* Product Name */}
          <Link to={`/products/${product._id}`}>
            <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1 hover:text-indigo-600 transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* Description */}
          {product.description && (
            <p className="text-xs text-gray-500 line-clamp-1 mb-2">
              {product.description}
            </p>
          )}

          {/* ================= RATING ================= */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex">
              {renderStars(product.rating || 0)}
            </div>

            <span className="text-xs text-gray-400">
              ({product.reviewCount || 0})
            </span>
          </div>

          {/* ================= PRICE ================= */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg font-bold text-gray-900">
              NPR {product.price.toLocaleString()}
            </span>

            {product.originalPrice &&
              product.originalPrice > product.price && (
                <span className="text-sm text-gray-400 line-through">
                  NPR {product.originalPrice.toLocaleString()}
                </span>
              )}
          </div>

          {/* ================= DELIVERY / COD ================= */}
          <div className="mt-2 flex items-center gap-3 text-xs text-gray-600">
            {product.deliveryDays && (
              <span className="flex items-center gap-1">
                <HiTruck className="w-3.5 h-3.5" />
                {product.deliveryDays} days
              </span>
            )}

            {product.cashOnDelivery && (
              <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded">
                COD
              </span>
            )}
          </div>

          {/* ================= STOCK ================= */}
          <div className="mt-3 flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                (product.stock ?? 0) > 0
                  ? 'bg-green-500'
                  : 'bg-red-500'
              }`}
            />

            <span
              className={`text-xs ${
                (product.stock ?? 0) > 0
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {(product.stock ?? 0) > 0
                ? `${product.stock} in stock`
                : 'Out of stock'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* ================= LOGIN MODAL ================= */}
      {isModalOpen && (
        <LoginModal
          isOpen={isModalOpen}
          onClose={closeModal}
        />
      )}
    </>
  );
}

export const ProductCard = memo(ProductCardComponent);
