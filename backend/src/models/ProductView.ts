import mongoose, { Schema, Document } from 'mongoose';
import { Types } from 'mongoose';

export interface ProductViewDocument extends Document {
  user: Types.ObjectId;
  product: Types.ObjectId;
  viewedAt: Date;
}

const productViewSchema = new Schema<ProductViewDocument>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  viewedAt: { type: Date, default: Date.now },
});

// Powers "recently viewed" lookups read by the recommendation service.
productViewSchema.index({ user: 1, viewedAt: -1 });

export const ProductView = mongoose.model<ProductViewDocument>('ProductView', productViewSchema);
