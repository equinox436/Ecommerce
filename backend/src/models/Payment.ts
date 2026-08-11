import mongoose, { Schema, Document } from 'mongoose';
import { IPayment, IPaymentEvent } from '../types';

export interface PaymentDocument extends Omit<IPayment, '_id'>, Document {}

const paymentEventSchema = new Schema<IPaymentEvent>(
  {
    type: { type: String, required: true },
    at: { type: Date, required: true, default: Date.now },
    detail: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const paymentSchema = new Schema<PaymentDocument>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    gateway: { type: String, enum: ['esewa', 'khalti'], required: true },
    amount: { type: Number, required: true, min: 0 }, // NPR paisa
    status: {
      type: String,
      enum: ['initiated', 'paid', 'failed', 'refunded'],
      default: 'initiated',
    },
    // Unique so a gateway reference maps to exactly one payment (replay safety).
    gatewayRef: { type: String, required: true, unique: true },
    gatewayTransactionId: { type: String },
    refundRef: { type: String },
    initiatedAt: { type: Date, default: Date.now },
    paidAt: { type: Date },
    refundedAt: { type: Date },
    events: { type: [paymentEventSchema], default: [] },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<PaymentDocument>('Payment', paymentSchema);
