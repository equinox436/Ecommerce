import { Request, Response, NextFunction } from 'express';
import { Cart, Product } from '../models';
import { inventoryService } from '../services/inventory.service';
import { AppError } from '../utils/errors';

async function getOrCreateCart(userId: string, populate = true) {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
      totalAmount: 0,
    });
  }

  if (populate) {
    await cart.populate('items.product');
  }

  return cart;
}

/**
 * GET /cart
 */
export async function getCart(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cart = await getOrCreateCart(
      req.user!._id.toString(),
      true
    );

    res.status(200).json({ cart });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /cart/items
 */
export async function addToCart(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      throw new AppError(404, 'Product not found');
    }

    // Check inventory
    const inventory = await inventoryService.getInventory(productId);

    if (inventory.stock < quantity) {
      throw new AppError(400, 'Insufficient stock');
    }

    const cart = await getOrCreateCart(
      req.user!._id.toString(),
      false
    );

    /**
     * Find existing product.
     *
     * String() makes ObjectId comparison reliable.
     */
    const existing = cart.items.find(
      (item) =>
        String(item.product) === String(product._id)
    );

    if (existing) {
      const newQuantity = existing.quantity + quantity;

      if (newQuantity > inventory.stock) {
        throw new AppError(
          400,
          `Only ${inventory.stock} units available`
        );
      }

      existing.quantity = newQuantity;

      // Keep current product price
      existing.price = product.price;
    } else {
      cart.items.push({
        product: product._id,
        quantity,
        price: product.price,
      });
    }

    await cart.save();

    await cart.populate('items.product');

    res.status(200).json({ cart });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /cart/items/:productId
 */
export async function updateCartItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;

    if (!productId) {
      throw new AppError(400, 'Product ID is required');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new AppError(
        400,
        'Quantity must be a positive integer'
      );
    }

    const cart = await getOrCreateCart(
      req.user!._id.toString(),
      false
    );

    /**
     * Find the item using String comparison.
     */
    const item = cart.items.find(
      (cartItem) =>
        String(cartItem.product) === String(productId)
    );

    if (!item) {
      throw new AppError(404, 'Item not in cart');
    }

    // Check inventory
    const inventory = await inventoryService.getInventory(
      productId
    );

    if (quantity > inventory.stock) {
      throw new AppError(
        400,
        `Only ${inventory.stock} units available`
      );
    }

    item.quantity = quantity;

    // Refresh price in case product price changed
    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      throw new AppError(404, 'Product not found');
    }

    item.price = product.price;

    await cart.save();

    await cart.populate('items.product');

    res.status(200).json({ cart });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /cart/items/:productId
 */
export async function removeFromCart(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId } = req.params;

    const cart = await getOrCreateCart(
      req.user!._id.toString(),
      false
    );

    const originalLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) =>
        String(item.product) !== String(productId)
    );

    if (cart.items.length === originalLength) {
      throw new AppError(404, 'Item not in cart');
    }

    await cart.save();

    await cart.populate('items.product');

    res.status(200).json({ cart });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /cart
 */
export async function clearCart(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cart = await getOrCreateCart(
      req.user!._id.toString(),
      false
    );

    cart.items = [];

    await cart.save();

    res.status(200).json({ cart });
  } catch (err) {
    next(err);
  }
}