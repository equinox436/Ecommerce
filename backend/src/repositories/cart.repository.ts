/**
 * Cart repository — all MongoDB queries for the Cart collection.
 */
import { Cart } from '../models';

export class CartRepository {
  async findOrCreate(userId: string) {
    let cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [], totalAmount: 0 });
      await cart.populate('items.product');
    }
    return cart;
  }

  findByUser(userId: string) {
    return Cart.findOne({ user: userId }).populate('items.product');
  }
}

export const cartRepository = new CartRepository();
