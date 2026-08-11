import { Types } from 'mongoose';

export type PaymentGateway = 'esewa' | 'khalti';
export type PaymentStatus = 'unpaid' | 'initiated' | 'paid' | 'failed' | 'refunded';

export interface IPaymentEvent {
  type: string;
  at: Date;
  detail?: Record<string, unknown>;
}

export interface IPayment {
  _id: Types.ObjectId;
  order: Types.ObjectId;
  user: Types.ObjectId;
  gateway: PaymentGateway;
  amount: number;
  status: 'initiated' | 'paid' | 'failed' | 'refunded';
  gatewayRef: string;
  gatewayTransactionId?: string;
  refundRef?: string;
  initiatedAt: Date;
  paidAt?: Date;
  refundedAt?: Date;
  events: IPaymentEvent[];
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}
