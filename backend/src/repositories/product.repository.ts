import { Product, Inventory } from '../models';
import type { ProductDocument } from '../models/Product';
import { Category } from '../models/Category';

interface ProductQuery {
  page: number;
  limit: number;
  category?: string;
  search?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  sortBy?: string;
}

export const productRepository = {
  async findAll(query: ProductQuery) {
    const filter: Record<string, unknown> = { isActive: true, isPublished: true };

    if (query.category) {
      // Check if this is a parent category - if so, include all descendant categories
      const category = await Category.findOne({ slug: query.category, parent: null });
      if (category) {
        // This is a parent category - find all child categories
        const children = await Category.find({ parent: category._id }).select('_id');
        const childSlugs = children.map((c) => c.name);
        filter.category = { $in: [category.name, ...childSlugs] };
      } else {
        // This is a leaf category or direct category name
        filter.category = query.category;
      }
    }
    if (query.brand) filter.brand = { $regex: query.brand, $options: 'i' };
    if (query.minPrice || query.maxPrice) {
      filter.price = {};
      if (query.minPrice) (filter.price as Record<string, number>).$gte = query.minPrice;
      if (query.maxPrice) (filter.price as Record<string, number>).$lte = query.maxPrice;
    }
    if (query.minRating) filter.rating = { $gte: query.minRating };
    if (query.search) filter.$text = { $search: query.search };

    let sort: Record<string, 1 | -1> = { createdAt: -1 };
    switch (query.sortBy) {
      case 'price-asc':
        sort = { price: 1 };
        break;
      case 'price-desc':
        sort = { price: -1 };
        break;
      case 'rating':
        sort = { rating: -1 };
        break;
      case 'popular':
        sort = { reviewCount: -1, rating: -1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    const skip = (query.page - 1) * query.limit;
    const [products, total] = await Promise.all([
      Product.find(filter).skip(skip).limit(query.limit).sort(sort),
      Product.countDocuments(filter),
    ]);

    return {
      products,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
    };
  },

  async findById(id: string): Promise<ProductDocument | null> {
    return Product.findById(id);
  },

  async findFeatured(limit: number = 20): Promise<ProductDocument[]> {
    return Product.find({ isActive: true, isPublished: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(limit);
  },

  async findTrending(limit: number = 20): Promise<ProductDocument[]> {
    return Product.find({ isActive: true, isPublished: true, isTrending: true })
      .sort({ rating: -1, reviewCount: -1 })
      .limit(limit);
  },

  async findDeals(limit: number = 20): Promise<ProductDocument[]> {
    return Product.find({ isActive: true, isPublished: true, isDeal: true, discount: { $gt: 0 } })
      .sort({ discountPercentage: -1, createdAt: -1 })
      .limit(limit);
  },

  async findNewArrivals(limit: number = 20): Promise<ProductDocument[]> {
    return Product.find({ isActive: true, isPublished: true })
      .sort({ createdAt: -1 })
      .limit(limit);
  },

  async search(q: string, limit: number = 10): Promise<{ suggestions: string[]; products: ProductDocument[] }> {
    const products = await Product.find(
      { isActive: true, isPublished: true, $text: { $search: q } },
      { score: { $meta: 'textScore' } }
    )
      .limit(limit)
      .sort({ score: { $meta: 'textScore' } });

    const suggestions = [...new Set(products.map((p) => p.name))].slice(0, 5);
    return { suggestions, products };
  },

  async create(data: Partial<ProductDocument>): Promise<ProductDocument> {
    return Product.create(data);
  },

  async update(id: string, data: Partial<ProductDocument>): Promise<ProductDocument | null> {
    return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  async softDelete(id: string): Promise<ProductDocument | null> {
    return Product.findByIdAndUpdate(id, { isActive: false }, { new: true });
  },
};