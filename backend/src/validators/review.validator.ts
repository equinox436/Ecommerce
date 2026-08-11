import { z } from 'zod';

export const reviewSchema = z.object({
  productId: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(100),
  comment: z.string().min(1).max(1000),
});

/**
 * Update only mutable review fields — never `user`/`product`.
 * Prevents mass-assignment via unvalidated Object.assign(review, req.body).
 */
export const reviewUpdateSchema = z
  .object({
    rating: z.number().int().min(1).max(5),
    title: z.string().min(1).max(100),
    comment: z.string().min(1).max(1000),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'No updatable fields provided' });
