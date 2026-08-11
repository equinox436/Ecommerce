import mongoose, { Schema, Document } from 'mongoose';
import { IProduct } from '../types';

export interface ProductDocument extends Omit<IProduct, '_id'>, Document {}

const productSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    discount: { type: Number, min: 0, default: 0 },
    discountPercentage: { type: Number, min: 0, max: 100, default: 0 },
    brand: { type: String, trim: true },
    category: { type: String, required: true },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
        alt: { type: String },
      }
    ],
    sku: { type: String, required: true, unique: true, trim: true },
    barcode: { type: String, sparse: true, unique: true, trim: true },
    weight: { type: Number, min: 0 },
    dimensions: {
      length: { type: Number, min: 0 },
      width: { type: Number, min: 0 },
      height: { type: Number, min: 0 },
    },
    warranty: { type: String, trim: true },
    returnPolicy: { type: String, trim: true },
    deliveryDays: { type: Number, min: 0 },
    cashOnDelivery: { type: Boolean, default: false },
    estimatedDelivery: { type: String, trim: true },
    tags: [{ type: String }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isDeal: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ── Pre-save hook: auto-calculate discount fields ─────────────────────────
productSchema.pre<ProductDocument>('save', function (next) {
  if (this.isModified('price') || this.isModified('originalPrice')) {
    if (this.originalPrice && this.originalPrice > 0 && this.price < this.originalPrice) {
      this.discount = this.originalPrice - this.price;
      this.discountPercentage = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
      this.isDeal = this.discount > 0;
    } else {
      this.discount = 0;
      this.discountPercentage = 0;
      this.isDeal = false;
    }
  }
  next();
});

// ── Indexes ───────────────────────────────────────────────────────────────
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ isFeatured: 1, isPublished: 1 });
productSchema.index({ isTrending: 1, isPublished: 1 });
productSchema.index({ isDeal: 1, discount: -1 });
productSchema.index({ isPublished: 1, createdAt: -1 });
productSchema.index({ brand: 1 });
// Note: barcode and slug have unique: true which creates indexes automatically

export const Product = mongoose.model<ProductDocument>('Product', productSchema);