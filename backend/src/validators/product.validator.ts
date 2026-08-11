import { z } from 'zod';

const dimensionsSchema = z
  .object({
    length: z.number().min(0).optional(),
    width: z.number().min(0).optional(),
    height: z.number().min(0).optional(),
  })
  .optional();

const productBaseSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().min(1, 'Description is required'),
  price: z.number().positive('Price must be positive'),
  originalPrice: z.number().positive().optional(),
  brand: z.string().max(100).optional(),
  category: z.string().min(1, 'Category is required'),
  // Images are uploaded via multipart/form-data, not sent as URLs
  images: z.array(z.any()).optional().default([]),
  sku: z.string().min(1, 'SKU is required').max(50),
  barcode: z.string().max(100).optional(),
  weight: z.number().min(0).optional(),
  dimensions: dimensionsSchema,
  warranty: z.string().max(500).optional(),
  returnPolicy: z.string().max(500).optional(),
  deliveryDays: z.number().int().min(0).optional(),
  cashOnDelivery: z.boolean().optional(),
  estimatedDelivery: z.string().max(100).optional(),
  tags: z.array(z.string()).optional().default([]),
  stock: z.number().int().min(0).optional().default(0),
  isFeatured: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const createProductSchema = productBaseSchema.refine(
  (data) => {
    if (data.originalPrice && data.originalPrice <= data.price) {
      return false;
    }
    return true;
  },
  { message: 'originalPrice must be greater than price', path: ['originalPrice'] }
);

export const updateProductSchema = productBaseSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  category: z.string().optional(),
  search: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  inStock: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  sortBy: z
    .enum(['newest', 'price-asc', 'price-desc', 'rating', 'popular'])
    .default('newest'),
});
