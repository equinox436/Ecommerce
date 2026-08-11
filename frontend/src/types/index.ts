// ============================================================
// Shared Domain Types (used by both new components and legacy features)
// ============================================================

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
  images: string[];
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

export interface Testimonial {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  review: string;
  role?: string;
}

export interface AIFeature {
  icon: string;
  title: string;
  description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  price: number;
}

// Legacy type used by features/cart
export interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

// Legacy type used by features/orders
export interface Order {
  _id: string;
  user: string;
  items: {
    product: Product;
    name: string;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

// Legacy type used by features/products
export interface Review {
  _id: string;
  user: { _id: string; name: string; avatar?: string };
  product: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'user' | 'admin';
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  products: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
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