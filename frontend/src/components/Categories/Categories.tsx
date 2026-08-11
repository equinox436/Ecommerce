import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SectionHeading from '../Shared/SectionHeading';
import { categoryService } from '../../features/categories/services/category.service';
import type { Category } from '../../types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_FEATURED_CATEGORIES = 8;

const CARD_ANIMATION_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Safely resolves a category image URL.
 * Returns a cleaned URL string or an empty string if the value is invalid.
 */
function resolveCategoryImage(image: string | undefined | null): string {
  if (!image) return '';
  const trimmed = image.trim();
  if (trimmed.length === 0) return '';
  return trimmed;
}

// ---------------------------------------------------------------------------
// CategoryCard
// ---------------------------------------------------------------------------

interface CategoryCardProps {
  category: Category;
  index: number;
  onClick: () => void;
}

const CategoryCard = memo(function CategoryCard({
  category,
  index,
  onClick,
}: CategoryCardProps) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = resolveCategoryImage(category.image);
  const hasUsableImage = Boolean(imageUrl) && !imageError;

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  return (
    <motion.div
      variants={{
        ...CARD_ANIMATION_VARIANTS,
        visible: {
          ...CARD_ANIMATION_VARIANTS.visible,
          transition: {
            ...CARD_ANIMATION_VARIANTS.visible.transition,
            delay: index * 0.05,
          },
        },
      }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group cursor-pointer"
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      tabIndex={0}
      role="link"
      aria-label={`Shop ${category.name}${category.discount ? `, ${category.discount}` : ''}`}
    >
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100 shadow-md hover:shadow-2xl transition-all duration-300 group-hover:scale-[1.02]">
        {/* Background Image */}
        {hasUsableImage ? (
          <img
            src={imageUrl}
            alt={category.name}
            loading="lazy"
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <span className="text-6xl opacity-40" aria-hidden="true">
              📦
            </span>
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />

        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-end p-4 text-white">
          <h3 className="text-sm md:text-base font-semibold text-center leading-tight line-clamp-2 drop-shadow-lg">
            {category.name}
          </h3>
          {category.discount && (
            <span className="text-xs font-medium bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full mt-1">
              {category.discount}
            </span>
          )}
        </div>

        {/* Hover indicator */}
        <div className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    </motion.div>
  );
});

// ---------------------------------------------------------------------------
// CategorySkeleton
// ---------------------------------------------------------------------------

function CategorySkeleton() {
  return (
    <div
      className="aspect-[4/5] rounded-2xl bg-gray-200 animate-pulse"
      aria-hidden="true"
    />
  );
}

// ---------------------------------------------------------------------------
// Categories (Homepage Preview)
// ---------------------------------------------------------------------------

export default function Categories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  /**
   * Fetches all active categories from the API, sorts them by sortOrder,
   * and stores the full sorted list in state.
   */
  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const { data } = await categoryService.list();
      const sorted = data.categories
        .filter((cat: Category) => cat.isActive)
        .sort(
          (a: Category, b: Category) =>
            (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
      setCategories(sorted);
    } catch {
      setError('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /**
   * Derives the first 8 featured categories from the full sorted list.
   * This is the single source of truth — no duplicate slicing.
   */
  const featuredCategories = useMemo(
    () => categories.slice(0, MAX_FEATURED_CATEGORIES),
    [categories]
  );

  /**
   * Navigates to the product listing page filtered by the selected category.
   * Uses React Router's useNavigate to preserve SPA behavior.
   */
  const handleCategoryClick = useCallback(
    (slug: string) => {
      navigate(`/products?category=${slug}`);
    },
    [navigate]
  );

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <section className="py-12 md:py-16 bg-gray-50">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Shop by Category"
          subtitle="Explore our most popular categories"
        />

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 gap-4 sm:gap-5 md:gap-6">
            {[...Array(MAX_FEATURED_CATEGORIES)].map((_, i) => (
              <CategorySkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4" role="alert">
              {error}
            </p>
            <button
              onClick={fetchCategories}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && featuredCategories.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No categories available yet.</p>
          </div>
        )}

        {/* Categories Grid */}
        {!isLoading && !error && featuredCategories.length > 0 && (
          <>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 gap-4 sm:gap-5 md:gap-6"
            >
              {featuredCategories.map((category, index) => (
                <CategoryCard
                  key={category._id}
                  category={category}
                  index={index}
                  onClick={() => handleCategoryClick(category.slug)}
                />
              ))}
            </motion.div>

            {/* View All Categories */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="mt-10 md:mt-12 text-center"
            >
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                View All Categories
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}