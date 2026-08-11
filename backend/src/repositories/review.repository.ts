/**
 * Review repository — all MongoDB queries for the Review collection.
 */
import { Review } from '../models';
import { Types } from 'mongoose';

export class ReviewRepository {
  findByProduct(productId: string) {
    return Review.find({ product: productId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
  }

  findById(id: string) {
    return Review.findById(id);
  }

  create(data: {
    user: unknown;
    product: unknown;
    rating: number;
    title: string;
    comment: string;
  }) {
    return Review.create(data);
  }

  deleteById(id: unknown) {
    return Review.findByIdAndDelete(id);
  }

  /** Aggregate average rating and total count for a product. */
  async aggregateRating(productId: Types.ObjectId | string) {
    const stats = await Review.aggregate([
      { $match: { product: new Types.ObjectId(productId) } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    return stats.length > 0
      ? { avgRating: stats[0].avgRating as number, count: stats[0].count as number }
      : null;
  }
}

export const reviewRepository = new ReviewRepository();
