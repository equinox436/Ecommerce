// ============================================================
// Product-specific types (separated from shared types for modularity)
// ============================================================

export interface ProductImage {
  url: string;
  publicId: string;
  alt?: string;
  order?: number;
  isPrimary?: boolean;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  discountPercentage?: number;
  brand?: string;
  category: string;
  images: ProductImage[];
  sku: string;
  barcode?: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  warranty?: string;
  returnPolicy?: string;
  deliveryDays?: number;
  cashOnDelivery?: boolean;
  estimatedDelivery?: string;
  tags: string[];
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isDeal: boolean;
  isPublished: boolean;
  isActive: boolean;
  stock?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  banner?: string;
  icon?: string;
  parent?: string;
  children: string[];
  subcategories: string[];
  discount?: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Inventory {
  _id: string;
  product: string;
  stock: number;
  reservedStock: number;
  sold: number;
  lowStockThreshold: number;
  warehouse: {
    name: string;
    location: string;
    contact: string;
  };
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'DISCONTINUED';
  createdAt: string;
  updatedAt: string;
}