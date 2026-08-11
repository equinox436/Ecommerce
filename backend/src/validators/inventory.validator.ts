import { z } from 'zod';

export const warehouseSchema = z.object({
  name: z.string().min(1, 'Warehouse name is required').max(100),
  location: z.string().min(1, 'Location is required').max(200),
  contact: z.string().min(1, 'Contact is required').max(100),
});

export const createInventorySchema = z.object({
  product: z.string().min(1, 'Product ID is required'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  lowStockThreshold: z.number().int().min(0).optional().default(5),
  warehouse: warehouseSchema,
});

export const updateInventorySchema = z.object({
  stock: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  warehouse: warehouseSchema.partial().optional(),
});

export const restockSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive('Quantity must be positive'),
});

export const reserveSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive('Quantity must be positive'),
});

export const releaseSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive('Quantity must be positive'),
});

export const inventoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'DISCONTINUED']).optional(),
});