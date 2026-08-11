import { Types } from 'mongoose';

export interface IDimensions {
  length: number;
  width: number;
  height: number;
}

export interface IProduct {
  _id: Types.ObjectId;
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
  dimensions?: IDimensions;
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
  createdAt: Date;
  updatedAt: Date;
}