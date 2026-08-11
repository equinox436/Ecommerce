import { Types } from 'mongoose';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  quantity: number;
  price: number;
}

export interface IShippingAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

import type { PaymentGateway, PaymentStatus } from './payment.types';

export interface IOrder {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: IShippingAddress;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentGateway?: PaymentGateway;
  gatewayRef?: string;
  paidAt?: Date;
  refundedAt?: Date;
  refundRef?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type { PaymentGateway, PaymentStatus };
