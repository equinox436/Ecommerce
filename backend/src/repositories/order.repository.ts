/**
 * Order repository — all MongoDB queries for the Order collection.
 */
import { Order } from '../models';
import type { ClientSession } from 'mongoose';

export class OrderRepository {
  findMany(filter: Record<string, unknown>) {
    return Order.find(filter).sort({ createdAt: -1 }).populate('items.product');
  }

  findById(id: string) {
    return Order.findById(id).populate('items.product');
  }

  create(data: Record<string, unknown>, session?: ClientSession) {
    return Order.create([data], session ? { session } : {});
  }

  updateStatus(id: string, status: string) {
    return Order.findByIdAndUpdate(id, { status }, { new: true });
  }

  updatePayment(
    id: unknown,
    fields: { paymentStatus: string; paidAt?: Date; status?: string }
  ) {
    return Order.findByIdAndUpdate(id, fields);
  }
}

export const orderRepository = new OrderRepository();
