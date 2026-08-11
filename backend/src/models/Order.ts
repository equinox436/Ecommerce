import mongoose, { Schema, Document } from 'mongoose';
import { IOrder, IOrderItem, IShippingAddress, OrderStatus } from '../types';

export interface OrderDocument extends Omit<IOrder, '_id'>, Document {}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new Schema<OrderDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[],
      default: 'pending',
    },
    shippingAddress: { type: shippingAddressSchema, required: true },
    paymentMethod: { type: String, required: true },
    // Payment tracking (Phase 2). Amounts elsewhere are NPR paisa integers.
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'initiated', 'paid', 'failed', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    paymentGateway: { type: String, enum: ['esewa', 'khalti'] },
    gatewayRef: { type: String },
    paidAt: { type: Date },
    refundedAt: { type: Date },
    refundRef: { type: String },
  },
  { timestamps: true }
);

export const Order = mongoose.model<OrderDocument>('Order', orderSchema);
