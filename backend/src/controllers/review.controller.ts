import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Review, Product } from '../models';
import { AppError } from '../utils/errors';

/** Recompute and persist a product's average rating and review count. */
async function recalcProductRating(productId: Types.ObjectId | string): Promise<void> {
  const stats = await Review.aggregate([
    { $match: { product: new Types.ObjectId(productId) } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count,
    });
  } else {
    // No reviews left — reset to defaults.
    await Product.findByIdAndUpdate(productId, { rating: 0, reviewCount: 0 });
  }
}

export async function getProductReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}

export async function createReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { productId, rating, title, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) throw new AppError(404, 'Product not found');

    const review = await Review.create({
      user: req.user!._id,
      product: productId,
      rating,
      title,
      comment,
    });

    await recalcProductRating(productId);

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}

export async function updateReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) throw new AppError(404, 'Review not found');
    if (review.user.toString() !== req.user!._id.toString()) {
      throw new AppError(403, 'Access denied');
    }

    // Only validated, whitelisted fields — never user/product (mass-assignment guard).
    const { rating, title, comment } = req.body as {
      rating?: number;
      title?: string;
      comment?: string;
    };
    if (rating !== undefined) review.rating = rating;
    if (title !== undefined) review.title = title;
    if (comment !== undefined) review.comment = comment;

    await review.save();
    await recalcProductRating(review.product);

    res.json({ review });
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) throw new AppError(404, 'Review not found');
    if (review.user.toString() !== req.user!._id.toString()) {
      throw new AppError(403, 'Access denied');
    }

    const productId = review.product;
    await review.deleteOne();
    await recalcProductRating(productId);

    res.json({ message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
}
