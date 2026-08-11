import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';

import SectionHeading from '../Shared/SectionHeading';
import { ProductCard } from './ProductCard';
import { productService } from '../../services/product.service';
import type { Product } from '../../types/product';

/*
 * Fallback products.
 * These are only shown when the backend/API is unavailable.
 */
const MOCK_PRODUCTS: Product[] = [
  {
    _id: 'mock-1',
    name: 'Premium Wireless Headphones',
    description: 'High-quality wireless headphones',
    price: 12999,
    originalPrice: 17999,
    category: 'Electronics',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-wh-001',
        alt: 'Premium Wireless Headphones',
      },
    ],
    stock: 25,
    sku: 'WH-001',
    tags: ['wireless', 'audio'],
    rating: 4.8,
    reviewCount: 256,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 28,
    discountPercentage: 28,
    brand: 'Sony',
    createdAt: '',
    updatedAt: '',
  },
  {
    _id: 'mock-2',
    name: 'Smart Fitness Watch Pro',
    description: 'Advanced fitness tracking smartwatch',
    price: 24999,
    originalPrice: 34999,
    category: 'Electronics',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-fw-002',
        alt: 'Smart Fitness Watch',
      },
    ],
    stock: 18,
    sku: 'FW-002',
    tags: ['smartwatch', 'fitness'],
    rating: 4.6,
    reviewCount: 189,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 29,
    discountPercentage: 29,
    brand: 'Samsung',
    createdAt: '',
    updatedAt: '',
  },
  {
    _id: 'mock-3',
    name: 'Minimalist Leather Backpack',
    description: 'Premium handcrafted leather backpack',
    price: 8999,
    originalPrice: 11999,
    category: 'Fashion',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-bp-003',
        alt: 'Leather Backpack',
      },
    ],
    stock: 40,
    sku: 'BP-003',
    tags: ['leather', 'backpack'],
    rating: 4.9,
    reviewCount: 312,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 25,
    discountPercentage: 25,
    brand: 'Urban',
    createdAt: '',
    updatedAt: '',
  },
  {
    _id: 'mock-4',
    name: 'Organic Skincare Kit',
    description: 'Natural organic skincare set',
    price: 5999,
    originalPrice: 7999,
    category: 'Beauty',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-sk-004',
        alt: 'Organic Skincare Kit',
      },
    ],
    stock: 30,
    sku: 'SK-004',
    tags: ['organic', 'skincare'],
    rating: 4.7,
    reviewCount: 178,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 25,
    discountPercentage: 25,
    brand: 'Nature',
    createdAt: '',
    updatedAt: '',
  },
  {
    _id: 'mock-5',
    name: 'Ergonomic Office Chair',
    description: 'Premium ergonomic office chair',
    price: 45999,
    originalPrice: 59999,
    category: 'Home & Living',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-ec-005',
        alt: 'Ergonomic Office Chair',
      },
    ],
    stock: 10,
    sku: 'EC-005',
    tags: ['ergonomic', 'office'],
    rating: 4.5,
    reviewCount: 94,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 23,
    discountPercentage: 23,
    brand: 'Comfort',
    createdAt: '',
    updatedAt: '',
  },
  {
    _id: 'mock-6',
    name: 'Bluetooth Portable Speaker',
    description: 'Waterproof portable Bluetooth speaker',
    price: 7999,
    originalPrice: 10999,
    category: 'Electronics',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-sp-006',
        alt: 'Bluetooth Speaker',
      },
    ],
    stock: 50,
    sku: 'SP-006',
    tags: ['bluetooth', 'speaker'],
    rating: 4.4,
    reviewCount: 215,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 27,
    discountPercentage: 27,
    brand: 'JBL',
    createdAt: '',
    updatedAt: '',
  },
  {
    _id: 'mock-7',
    name: 'Mechanical Gaming Keyboard',
    description: 'RGB mechanical gaming keyboard',
    price: 14999,
    originalPrice: 19999,
    category: 'Computers',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-kb-007',
        alt: 'Mechanical Gaming Keyboard',
      },
    ],
    stock: 22,
    sku: 'KB-007',
    tags: ['gaming', 'keyboard'],
    rating: 4.8,
    reviewCount: 167,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 25,
    discountPercentage: 25,
    brand: 'Logitech',
    createdAt: '',
    updatedAt: '',
  },
  {
    _id: 'mock-8',
    name: 'Smartphone Tripod Stand',
    description: 'Professional-grade smartphone tripod',
    price: 3999,
    originalPrice: 5499,
    category: 'Accessories',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1606986628253-5d9f2f6b4f9f?auto=format&fit=crop&w=900&q=85',
        publicId: 'mock-tp-008',
        alt: 'Smartphone Tripod',
      },
    ],
    stock: 65,
    sku: 'TP-008',
    tags: ['tripod', 'smartphone'],
    rating: 4.3,
    reviewCount: 143,
    isActive: true,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    discount: 27,
    discountPercentage: 27,
    brand: 'Ulanzi',
    createdAt: '',
    updatedAt: '',
  },
];

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);

        /*
         * Get published/featured products from the backend.
         *
         * If your backend supports an isFeatured filter, this will
         * return the actual featured products.
         */
        const result = await productService.list({
          page: 1,
          limit: 8,
        });

        if (mounted && result?.products?.length > 0) {
          setProducts(result.products.slice(0, 8));
        }
      } catch (error) {
        console.error('Failed to load featured products:', error);

        if (mounted) {
          setProducts(MOCK_PRODUCTS);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading
          title="Featured Products"
          subtitle="Handpicked selections curated just for you"
        />

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white animate-pulse"
              >
                <div className="aspect-square bg-gray-100" />

                <div className="p-4 space-y-3">
                  <div className="h-4 w-20 rounded bg-gray-100" />
                  <div className="h-4 w-4/5 rounded bg-gray-100" />
                  <div className="h-4 w-2/5 rounded bg-gray-100" />
                  <div className="h-6 w-1/2 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.slice(0, 8).map((product, index) => (
              <ProductCard
                key={product._id}
                product={product}
                index={index}
              />
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-indigo-200 transition-all group"
          >
            View All Products

            <HiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
