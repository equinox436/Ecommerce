import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiSparkles, HiTrendingUp, HiClock, HiShoppingBag } from 'react-icons/hi';
import SectionHeading from './SectionHeading';
import { ProductCard } from '../Products/ProductCard';
import { api } from '../../services/api.client';
import type { Product } from '../../types';

const RECOMMENDATION_TABS = [
  { id: 'recommended', label: 'Recommended for You', icon: HiSparkles },
  { id: 'trending', label: 'Trending Now', icon: HiTrendingUp },
  { id: 'recent', label: 'Recently Viewed', icon: HiClock },
  { id: 'bought', label: 'Frequently Bought', icon: HiShoppingBag },
];

const MOCK_RECOMMENDATIONS: Product[] = [
  { _id: 'r1', name: 'AI-Enhanced Smart Speaker', description: 'Smart speaker with AI', price: 15999, originalPrice: 19999, category: 'Electronics', images: [], stock: 20, sku: 'SS-001', tags: [], rating: 4.7, reviewCount: 134, isActive: true, discount: 20, createdAt: '', updatedAt: '' },
  { _id: 'r2', name: 'Noise-Canceling Earbuds', description: 'Premium wireless earbuds', price: 18999, originalPrice: 24999, category: 'Electronics', images: [], stock: 35, sku: 'EB-001', tags: [], rating: 4.6, reviewCount: 201, isActive: true, discount: 24, createdAt: '', updatedAt: '' },
  { _id: 'r3', name: 'Smart Home Security Camera', description: 'AI-powered security cam', price: 8999, originalPrice: 11999, category: 'Electronics', images: [], stock: 15, sku: 'SC-001', tags: [], rating: 4.5, reviewCount: 89, isActive: true, discount: 25, createdAt: '', updatedAt: '' },
  { _id: 'r4', name: 'Ultra-Light Laptop Stand', description: 'Ergonomic laptop stand', price: 4999, originalPrice: 6999, category: 'Accessories', images: [], stock: 45, sku: 'LS-001', tags: [], rating: 4.4, reviewCount: 76, isActive: true, discount: 29, createdAt: '', updatedAt: '' },
];

export default function AIRecommendations() {
  const [activeTab, setActiveTab] = useState('recommended');
  const [products, setProducts] = useState<Product[]>(MOCK_RECOMMENDATIONS);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const endpoint = activeTab === 'recommended' ? '/products/recommended'
          : activeTab === 'trending' ? '/products/trending'
          : '/products';
        const { data } = await api.get(endpoint, { params: { limit: 4 } });
        if (data?.products?.length > 0 || data?.recommendations?.length > 0) {
          setProducts(data.products || data.recommendations);
        }
      } catch {
        // Use mock data
      }
    };
    fetchRecommendations();
  }, [activeTab]);

  return (
    <section className="py-20 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading
          title="AI-Powered Recommendations"
          subtitle="Personalized suggestions powered by machine learning"
        />

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {RECOMMENDATION_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-700 text-white shadow-lg shadow-indigo-200'
                    : 'bg-white text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 border border-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {products.map((product, index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}