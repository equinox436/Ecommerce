import { z } from 'zod';

export const cartItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().min(1).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1),
});
