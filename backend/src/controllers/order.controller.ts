import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Cart, Order, Product, Inventory } from '../models';
import type { OrderDocument } from '../models/Order';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { publishOrderConfirmed } from '../events/streams.publisher';

export async function listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter = req.user!.role === 'admin' ? {} : { user: req.user!._id };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('items.product');
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');
    if (!order) throw new AppError(404, 'Order not found');
    if (req.user!.role !== 'admin' && order.user.toString() !== req.user!._id.toString()) {
      throw new AppError(403, 'Access denied');
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  const session = await mongoose.startSession();
  try {
    let order: OrderDocument | undefined;
    // Run stock decrement, order creation, and cart clearing in one transaction
    // so concurrent checkouts cannot oversell. Each decrement is guarded by a
    // conditional `stock: { $gte }` update — if it doesn't match, the whole
    // transaction aborts and no stock is touched.
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: req.user!._id }).populate('items.product').session(session);
      if (!cart || cart.items.length === 0) throw new AppError(400, 'Cart is empty');

      const orderItems = cart.items.map((item) => ({
        product: item.product,
        name: (item.product as unknown as { name?: string }).name ?? 'Product',
        quantity: item.quantity,
        price: item.price,
      }));

      for (const item of cart.items) {
        const result = await Inventory.updateOne(
          { product: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity, sold: item.quantity } },
          { session }
        );
        if (result.modifiedCount !== 1) {
          const name = (item.product as unknown as { name?: string }).name ?? 'product';
          throw new AppError(409, `INSUFFICIENT_STOCK: ${name}`);
        }
      }

      const created = await Order.create(
        [
          {
            user: req.user!._id,
            items: orderItems,
            totalAmount: cart.totalAmount,
            shippingAddress: req.body.shippingAddress,
            paymentMethod: req.body.paymentMethod,
          },
        ],
        { session }
      );
      order = created[0];

      cart.items = [];
      cart.totalAmount = 0;
      await cart.save({ session });
    });

    // Publish async AI events AFTER the transaction commits.
    // Best-effort: never fail the HTTP response on a stream publish error.
    if (order) {
      const productIds = (order as typeof order).items.map(
        (i: { product: unknown }) => String(i.product)
      );
      publishOrderConfirmed(req.user!._id.toString(), productIds).catch((err) => {
        logger.warn('[streams] publishOrderConfirmed failed:', err?.message);
      });
    }

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  } finally {
    await session.endSession();
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!order) throw new AppError(404, 'Order not found');
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
